import { collection, doc, onSnapshot, query, runTransaction, serverTimestamp, where } from "firebase/firestore";

const reservations = "pickup_reservations";
export const maxPickupQuantity = 99;

export async function requestPickup(db, patientId, inventoryId, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxPickupQuantity) {
    throw new Error(`Enter a quantity from 1 to ${maxPickupQuantity}.`);
  }

  const reservationRef = doc(collection(db, reservations));
  const inventoryRef = doc(db, "pharmacy_inventory", inventoryId);

  await runTransaction(db, async (transaction) => {
    const item = (await transaction.get(inventoryRef)).data();
    if (!item) throw new Error("This medicine is no longer listed.");
    if (!Number.isSafeInteger(item.stock) || item.stock < quantity) {
      throw new Error("There is insufficient stock for this request.");
    }
    const pharmacy = (await transaction.get(doc(db, "users", item.pharmacyId))).data();

    transaction.set(reservationRef, {
      patientId,
      pharmacyId: item.pharmacyId,
      pharmacyName: pharmacy?.name ?? "Pharmacy",
      inventoryId,
      medicine: item.name,
      quantity,
      status: "pending",
      createdAt: serverTimestamp(),
    });
  });

  return reservationRef.id;
}

export function subscribeToPickups(db, role, uid, onUpdate, onError) {
  const ownerField = role === "pharmacy" ? "pharmacyId" : "patientId";
  const userPickups = query(collection(db, reservations), where(ownerField, "==", uid));
  return onSnapshot(userPickups, (snapshot) => {
    const requests = snapshot.docs.map((record) => ({ ...record.data(), id: record.id }));
    requests.sort((left, right) => (right.createdAt?.toMillis() ?? 0) - (left.createdAt?.toMillis() ?? 0));
    onUpdate(requests);
  }, onError);
}

export async function updatePickup(db, reservationId, actorId, status) {
  const reservationRef = doc(db, reservations, reservationId);

  const commit = () => runTransaction(db, async (transaction) => {
    const reservation = (await transaction.get(reservationRef)).data();
    if (!reservation) throw new Error("This pickup request no longer exists.");

    const patientCancels = status === "cancelled" && reservation.patientId === actorId;
    const pharmacyResponds = ["confirmed", "declined"].includes(status) && reservation.pharmacyId === actorId;
    if (!patientCancels && !pharmacyResponds) throw new Error("You cannot update this pickup request.");
    if (reservation.status === status) return;
    if (reservation.status !== "pending") throw new Error("This request has already been resolved.");

    if (status === "confirmed") {
      const inventoryRef = doc(db, "pharmacy_inventory", reservation.inventoryId);
      const item = (await transaction.get(inventoryRef)).data();
      if (!item || item.pharmacyId !== actorId) throw new Error("The inventory item is no longer available.");
      const { quantity } = reservation;
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxPickupQuantity) {
        throw new Error("This request has an invalid quantity.");
      }
      if (!Number.isSafeInteger(item.stock) || item.stock < quantity) {
        throw new Error("Insufficient stock. Update inventory or decline the request.");
      }

      transaction.update(inventoryRef, {
        stock: item.stock - quantity,
        lastConfirmedPickupId: reservationId,
        updatedAt: serverTimestamp(),
      });
    }

    transaction.update(reservationRef, { status, resolvedAt: serverTimestamp() });
  });

  try {
    await commit();
  } catch (error) {
    // The stock-delta rule can reject a stale concurrent confirmation before
    // Firestore retries it. Re-read once to resolve the current stock or status.
    if (status !== "confirmed" || error.code !== "permission-denied") throw error;
    await commit();
  }
}

export function pickupErrorMessage(error) {
  if (error.code === "permission-denied") return "Pickup access was denied. Check the Firestore rules or your account.";
  if (error.code === "unavailable") return "Unable to reach Firestore. Reconnect and try again.";
  return error.message || "The pickup request could not be updated.";
}
