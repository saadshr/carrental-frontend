import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../services/authService";
import reservationService from "../services/reservationService";
import { errorMessage, Icon, money, today } from "./UI";
export default function ReservationForm({ car }) {
  const navigate = useNavigate(),
    draftKey = `saadrent-booking-${car.id}`;
  const [form, setForm] = useState(() => {
    try {
      return (
        JSON.parse(sessionStorage.getItem(draftKey)) || {
          start_date: "",
          end_date: "",
          notes: "",
        }
      );
    } catch (_) {
      return { start_date: "", end_date: "", notes: "" };
    }
  });
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [success, setSuccess] = useState(false);
  const price = useMemo(
    () =>
      reservationService.calculatePrice(
        form.start_date,
        form.end_date,
        car.price_per_day,
      ),
    [form.start_date, form.end_date, car.price_per_day],
  );
  const change = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    sessionStorage.setItem(draftKey, JSON.stringify(next));
    setError("");
  };
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (
      !form.start_date ||
      !form.end_date ||
      form.start_date < today() ||
      form.end_date <= form.start_date ||
      price.days < 1
    ) {
      setError(
        "Choisissez une date de départ à partir d’aujourd’hui et un retour après le départ.",
      );
      return;
    }
    if (!authService.isLoggedIn()) {
      navigate("/login", { state: { from: `/cars/${car.id}` } });
      return;
    }
    setBusy(true);
    try {
      await reservationService.create({ car_id: car.id, ...form });
      sessionStorage.removeItem(draftKey);
      setSuccess(true);
    } catch (e) {
      setError(
        errorMessage(
          e,
          "La réservation n’a pas pu être créée. Veuillez réessayer.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <aside className="booking-panel">
      <p className="daily-price">
        <strong>{money(car.price_per_day)}</strong> / jour
      </p>
      <h2>Votre prochaine escapade</h2>
      {success ? (
        <div className="booking-success" role="status">
          <Icon name="check" />
          <h3>Réservation créée.</h3>
          <p>Votre demande est en attente de confirmation.</p>
          <Link to="/reservations" className="sr-btn-primary">
            Mes réservations <Icon />
          </Link>
        </div>
      ) : car.status !== "available" ? (
        <div className="feedback">
          <p>Ce véhicule est actuellement indisponible.</p>
          <Link className="text-link" to="/cars?status=available">
            Voir les véhicules disponibles <Icon />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit}>
          <label>
            Départ
            <input
              className="sr-input"
              type="date"
              required
              min={today()}
              value={form.start_date}
              onChange={(e) => change("start_date", e.target.value)}
            />
          </label>
          <label>
            Retour
            <input
              className="sr-input"
              type="date"
              required
              min={
                form.start_date
                  ? new Date(new Date(form.start_date).getTime() + 86400000)
                      .toISOString()
                      .slice(0, 10)
                  : today()
              }
              value={form.end_date}
              onChange={(e) => change("end_date", e.target.value)}
            />
          </label>
          <label>
            Notes <span className="muted">(optionnel)</span>
            <textarea
              className="sr-input"
              rows="3"
              placeholder="Précisez vos besoins ou remarques"
              value={form.notes}
              onChange={(e) => change("notes", e.target.value)}
            />
          </label>
          <div className="price-summary">
            <div>
              <span>Résumé</span>
              <span>
                {price.days > 0
                  ? `${price.days} jour${price.days > 1 ? "s" : ""} × ${money(car.price_per_day)}`
                  : "Choisissez vos dates"}
              </span>
            </div>
            <div className="summary-total">
              <strong>Total</strong>
              <strong>{price.days > 0 ? money(price.total) : "—"}</strong>
            </div>
          </div>
          {error && (
            <p className="inline-error" role="alert">
              {error}
            </p>
          )}
          <button className="sr-btn-primary" type="submit" disabled={busy}>
            {busy ? "Réservation en cours…" : "Confirmer la réservation"}
            <Icon />
          </button>
          {!authService.isLoggedIn() && (
            <p className="booking-hint">
              Connectez-vous à l’étape suivante pour confirmer.
            </p>
          )}
        </form>
      )}
    </aside>
  );
}
