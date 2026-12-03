import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { auth, db } from "../firebaseConfig";
import { pickupErrorMessage, subscribeToPickups, updatePickup } from "../services/pickupReservations";
import Navbar from "./Navbar";

export default function PickupReservations({ role }) {
  const [requests, setRequests] = useState(null);
  const [readError, setReadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(null);
  const pharmacy = role === "pharmacy";
  const uid = auth.currentUser?.uid;

  useEffect(() => {
    if (!uid) return;
    return subscribeToPickups(db, role, uid, setRequests, (error) => setReadError(pickupErrorMessage(error)));
  }, [role, uid]);

  async function respond(id, status) {
    setBusy(id);
    setActionError("");
    try {
      await updatePickup(db, id, uid, status);
    } catch (error) {
      setActionError(pickupErrorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="min-h-screen bg-mesh">
      <Navbar />
      <main className="mx-auto max-w-3xl space-y-4 p-5">
        <Link to={pharmacy ? "/pharmacy/inventory" : "/search-medicines"} className="font-semibold text-teal-800 underline">
          {pharmacy ? "Back to inventory" : "Find medicines"}
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">{pharmacy ? "Pickup requests" : "My pickups"}</h1>
        {pharmacy && <p>Confirming a pending request deducts the requested quantity from inventory.</p>}
        {readError && <p role="alert" className="text-red-800">{readError}</p>}
        {actionError && <p role="alert" className="text-red-800">{actionError}</p>}
        {!requests && !readError && <p role="status">Loading pickup requests…</p>}
        {requests?.length === 0 && <p>No pickup requests yet.</p>}
        <ul className="space-y-3">
          {requests?.map((request) => (
            <li key={request.id} className="glass-card rounded-xl p-4">
              <h2 className="font-bold text-slate-900">{request.medicine}</h2>
              {!pharmacy && <p>{request.pharmacyName}</p>}
              <p>Quantity {request.quantity} · <span className="capitalize">{request.status}</span></p>
              <p className="text-sm text-slate-600">Pickup reference {request.id}</p>
              {request.status === "pending" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {pharmacy && (
                    <button type="button" disabled={busy !== null} onClick={() => respond(request.id, "confirmed")} className="rounded bg-teal-700 px-3 py-2 font-semibold text-white disabled:opacity-60">
                      Confirm pickup
                    </button>
                  )}
                  <button type="button" disabled={busy !== null} onClick={() => respond(request.id, pharmacy ? "declined" : "cancelled")} className="rounded border border-slate-400 px-3 py-2 font-semibold disabled:opacity-60">
                    {pharmacy ? "Decline" : "Cancel request"}
                  </button>
                  {busy === request.id && <p role="status">Updating request…</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
