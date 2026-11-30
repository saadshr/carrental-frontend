import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { vehicleMedia } from "../services/vehicleMedia";
export const categories = {
  economy: "Économique",
  standard: "Standard",
  suv: "SUV",
  luxury: "Luxe",
};
export const money = (value) =>
  `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(Number(value) || 0)} DH`;
export const dateLabel = (value) =>
  new Date(value).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const errorMessage = (
  error,
  fallback = "Une erreur est survenue. Veuillez réessayer.",
) => {
  const data = error.response?.data;
  return data?.errors
    ? Object.values(data.errors).flat().join(" ")
    : data?.error || data?.message || fallback;
};
export function Icon({ name = "arrow", ...props }) {
  const paths = {
    arrow: <path d="M4 12h16M14 6l6 6-6 6" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    car: (
      <>
        <path d="m4 10 2-6h12l2 6M3 10h18v8H3zM6 18v2m12-2v2M6 14h2m8 0h2" />
      </>
    ),
    person: (
      <>
        <circle cx="12" cy="7" r="3" />
        <path d="M5 21v-3a7 7 0 0 1 14 0v3z" />
      </>
    ),
    calendar: (
      <>
        <rect x="4" y="5" width="16" height="16" rx="2" />
        <path d="M8 3v4m8-4v4M4 11h16" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    coins: (
      <>
        <ellipse cx="9" cy="8" rx="6" ry="3" />
        <path d="M3 8v5c0 4 12 4 12 0V8M3 12v5c0 4 12 4 12 0M15 5c8 0 8 6 0 6m3-3v9" />
      </>
    ),
    screen: (
      <>
        <rect x="4" y="4" width="16" height="13" rx="1" />
        <path d="m2 21 2-4h16l2 4z" />
      </>
    ),
  };
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.arrow}
    </svg>
  );
}
export function Brand() {
  return (
    <span className="brand">
      Saad<span>Rent</span>
    </span>
  );
}
export function Status({ value }) {
  const labels = {
    available: "Disponible",
    rented: "Louée",
    maintenance: "Maintenance",
    pending: "En attente",
    confirmed: "Confirmée",
    cancelled: "Annulée",
    completed: "Terminée",
  };
  return (
    <span className={`status status-${value}`}>{labels[value] || value}</span>
  );
}
export function Feedback({ loading, error, onRetry, children }) {
  if (loading)
    return (
      <div className="feedback" role="status">
        <span className="loading-line" />
        Chargement en cours…
      </div>
    );
  if (error)
    return (
      <div className="feedback feedback-error" role="alert">
        <p>{error}</p>
        {onRetry && (
          <button className="sr-btn-secondary" onClick={onRetry}>
            Réessayer
          </button>
        )}
      </div>
    );
  return children;
}
export function VehicleImage({ car, className = "", ...props }) {
  const [failed, setFailed] = useState(false);
  const media = vehicleMedia(car);
  useEffect(() => setFailed(false), [car?.image]);
  return media.src && !failed ? (
    <div className={`vehicle-image-frame ${className}`}>
      <img
        src={media.src}
        alt={`${car.brand} ${car.model}${media.illustration ? " — illustration du modèle" : ""}`}
        className="vehicle-image"
        onError={() => setFailed(true)}
        {...props}
      />
      {media.illustration && (
        <span className="image-caption">Illustration du modèle</span>
      )}
    </div>
  ) : (
    <div
      className={`image-unavailable ${className}`}
      role="img"
      aria-label={`Photo indisponible : ${car?.brand || ""} ${car?.model || ""}`}
    >
      <Icon name="car" />
      <span>Photo à venir</span>
    </div>
  );
}
export function Footer() {
  return (
    <footer className="site-footer container">
      <Link to="/" aria-label="SaadRent accueil">
        <Brand />
      </Link>
      <div>
        <strong>La flotte</strong>
        <Link to="/cars">Nos véhicules</Link>
        <Link to="/cars?type=suv">SUV</Link>
      </div>
      <div>
        <strong>Mon espace</strong>
        <Link to="/dashboard">Mon compte</Link>
        <Link to="/reservations">Mes réservations</Link>
      </div>
      <p>
        SaadRent
        <br />
        Location de voitures au Maroc.
      </p>
    </footer>
  );
}
export function AccountTabs({ active }) {
  return (
    <nav className="page-tabs" aria-label="Espace client">
      <Link className={active === "dashboard" ? "active" : ""} to="/dashboard">
        Mon espace
      </Link>
      <Link
        className={active === "reservations" ? "active" : ""}
        to="/reservations"
      >
        Mes réservations
      </Link>
    </nav>
  );
}
