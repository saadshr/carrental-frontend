import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import reservationService from "../services/reservationService";
import authService from "../services/authService";
import ReservationRow from "../components/ReservationRow";
import {
  AccountTabs,
  errorMessage,
  Feedback,
  Icon,
  money,
} from "../components/UI";
export default function UserDashboard() {
  const [stats, setStats] = useState(null),
    [user, setUser] = useState(authService.getUser()),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [s, u] = await Promise.all([
        reservationService.getDashboard(),
        authService.getMe(),
      ]);
      setStats(s.data);
      setUser(u.data);
    } catch (e) {
      setError(errorMessage(e, "Impossible de charger votre espace."));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  return (
    <main className="sr-page">
      <h1 className="display-title">
        Bonjour, {user?.name?.split(" ")[0] || "à vous"}.
      </h1>
      <AccountTabs active="dashboard" />
      <Feedback loading={loading} error={error} onRetry={load}>
        {stats && (
          <>
            <div className="kpi-strip">
              {[
                ["Total des réservations", stats.total_reservations],
                ["En attente", stats.pending_reservations],
                ["Confirmées", stats.confirmed_reservations],
                ["Montant dépensé", money(stats.total_spent)],
              ].map(([label, value]) => (
                <div className="kpi-item" key={label}>
                  <p>{label}</p>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <div className="dashboard-columns">
              <section className="dashboard-panel">
                <h2>Mes informations</h2>
                <dl className="profile-list">
                  {[
                    ["Nom complet", user?.name],
                    ["Adresse e-mail", user?.email],
                    ["Téléphone", user?.phone || "Non renseigné"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="dashboard-panel">
                <h2>Mes réservations récentes</h2>
                {stats.recent_reservations.length ? (
                  stats.recent_reservations.map((r) => (
                    <ReservationRow key={r.id} reservation={r} />
                  ))
                ) : (
                  <div className="feedback">
                    <p>Votre prochain voyage vous attend.</p>
                    <Link to="/cars" className="text-link">
                      Découvrir nos véhicules <Icon />
                    </Link>
                  </div>
                )}
                <Link className="text-link empty-link" to="/reservations">
                  Toutes mes réservations <Icon />
                </Link>
              </section>
            </div>
          </>
        )}
      </Feedback>
    </main>
  );
}
