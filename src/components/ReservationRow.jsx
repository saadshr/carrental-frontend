import React from "react";
import { Link } from "react-router-dom";
import { dateLabel, Icon, money, Status, VehicleImage } from "./UI";
export default function ReservationRow({ reservation: r, onCancel, busy }) {
  return (
    <article className="reservation-row">
      <div className="reservation-thumb">
        <VehicleImage car={r.car} loading="lazy" />
      </div>
      <div className="reservation-info">
        <h3>
          {r.car ? `${r.car.brand} ${r.car.model}` : "Véhicule indisponible"}
        </h3>
        <p>
          {dateLabel(r.start_date)} — {dateLabel(r.end_date)}
        </p>
        {r.notes && <p>{r.notes}</p>}
      </div>
      <div className="reservation-end">
        <strong>{money(r.total_price)}</strong>
        <Status value={r.status} />
        <div className="reservation-actions">
          {r.car && (
            <Link to={`/cars/${r.car.id}`} className="text-link">
              Voir le véhicule <Icon />
            </Link>
          )}
          {onCancel && ["pending", "confirmed"].includes(r.status) && (
            <button
              className="sr-btn-danger"
              onClick={() => onCancel(r.id)}
              disabled={busy}
            >
              {busy ? "Annulation…" : "Annuler"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
