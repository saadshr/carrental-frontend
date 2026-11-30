import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import reservationService from "../services/reservationService";
import ReservationRow from "../components/ReservationRow";
import { AccountTabs, errorMessage, Feedback, Icon } from "../components/UI";
export default function MyReservations() {
  const [reservations, setReservations] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [actionError, setActionError] = useState(""),
    [busy, setBusy] = useState(null),
    [status, setStatus] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await reservationService.getMyReservations();
      setReservations(res.data);
    } catch (e) {
      setError(errorMessage(e, "Impossible de charger vos réservations."));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const cancel = async (id) => {
    if (
      !window.confirm(
        "Annuler cette réservation ? Le véhicule sera remis à disposition.",
      )
    )
      return;
    setBusy(id);
    setActionError("");
    try {
      await reservationService.cancel(id);
      await load();
    } catch (e) {
      setActionError(
        errorMessage(e, "Impossible d’annuler cette réservation."),
      );
    } finally {
      setBusy(null);
    }
  };
  const filtered = reservations.filter((r) => !status || r.status === status);
  return (
    <main className="sr-page">
      <div className="section-heading">
        <h1 className="display-title">Mes réservations</h1>
        <Link to="/cars" className="text-link">
          Un nouveau départ <Icon />
        </Link>
      </div>
      <AccountTabs active="reservations" />
      <div className="results-toolbar">
        <p>
          {filtered.length} réservation{filtered.length === 1 ? "" : "s"}
        </p>
        <label>
          Statut
          <select
            className="sr-input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="confirmed">Confirmées</option>
            <option value="cancelled">Annulées</option>
            <option value="completed">Terminées</option>
          </select>
        </label>
      </div>
      {actionError && (
        <p className="inline-error" role="alert">
          {actionError}
        </p>
      )}
      <Feedback loading={loading} error={error} onRetry={load}>
        {filtered.length ? (
          <div className="reservation-history">
            {filtered.map((r) => (
              <ReservationRow
                key={r.id}
                reservation={r}
                onCancel={cancel}
                busy={busy === r.id}
              />
            ))}
          </div>
        ) : (
          <div className="feedback">
            <h2>
              {status
                ? "Aucune réservation avec ce statut."
                : "Votre prochaine destination commence ici."}
            </h2>
            <Link to="/cars" className="text-link">
              Explorer la flotte <Icon />
            </Link>
          </div>
        )}
      </Feedback>
    </main>
  );
}
