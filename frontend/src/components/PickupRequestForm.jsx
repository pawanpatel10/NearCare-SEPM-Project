import { useRef, useState } from "react";
import { auth, db } from "../firebaseConfig";
import { maxPickupQuantity, pickupErrorMessage, requestPickup } from "../services/pickupReservations";

export default function PickupRequestForm({ place }) {
  const [quantity, setQuantity] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const submitLock = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (submitLock.current || sent) return;
    const patient = auth.currentUser;
    if (!patient) {
      setError("Sign in to request a pickup.");
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setError("");
    try {
      await requestPickup(db, patient.uid, place.inventoryId, Number(quantity));
      setSent(true);
    } catch (failure) {
      setError(pickupErrorMessage(failure));
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form onClick={(event) => event.stopPropagation()} onSubmit={submit} className="mt-4 space-y-2 border-t border-slate-100 pt-4">
      {sent ? (
        <p role="status" className="text-sm text-teal-800">Pickup requested. <a href="/my-pickups" className="underline">View your requests</a> for confirmation.</p>
      ) : (
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-medium text-slate-700">
            Pickup quantity
            <input
              type="number"
              min="1"
              max={maxPickupQuantity}
              step="1"
              required
              value={quantity}
              disabled={submitting}
              onChange={(event) => setQuantity(event.target.value)}
              className="mt-1 block w-24 rounded border border-slate-300 px-2 py-1"
            />
          </label>
          <button type="submit" disabled={submitting} className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-60">
            {submitting ? "Sending…" : "Request pickup"}
          </button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </form>
  );
}
