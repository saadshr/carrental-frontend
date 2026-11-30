import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import carService from "../services/carService";
import ReservationForm from "../components/ReservationForm";
import {
  categories,
  errorMessage,
  Feedback,
  Icon,
  Status,
  VehicleImage,
} from "../components/UI";
export default function CarDetail() {
  const { id } = useParams();
  const [car, setCar] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    carService
      .getOne(id)
      .then((res) => {
        if (active) setCar(res.data);
      })
      .catch((e) => {
        if (active)
          setError(
            errorMessage(
              e,
              "Véhicule introuvable ou momentanément indisponible.",
            ),
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, retry]);
  return (
    <main className="container detail-page">
      <nav className="breadcrumb" aria-label="Fil d’Ariane">
        <Link to="/cars">Nos véhicules</Link>
        <span>/</span>
        <span>{car ? `${car.brand} ${car.model}` : "Détails du véhicule"}</span>
      </nav>
      <Feedback
        loading={loading}
        error={error}
        onRetry={() => setRetry(retry + 1)}
      >
        {car && (
          <div className="detail-layout">
            <section>
              <h1 className="display-title">
                {car.brand} {car.model}
              </h1>
              <VehicleImage car={car} className="detail-image" />
              <h2 className="detail-subtitle">Détails du véhicule</h2>
              <div className="specifications">
                <div>
                  <Icon name="car" />
                  <span>
                    Catégorie<strong>{categories[car.type] || car.type}</strong>
                  </span>
                </div>
                <div>
                  <Icon name="person" />
                  <span>
                    Places<strong>{car.seats} places</strong>
                  </span>
                </div>
                <Status value={car.status} />
              </div>
              <div className="description">
                <h2>Description</h2>
                <p>
                  {car.description ||
                    "Aucune description renseignée pour ce véhicule."}
                </p>
                <p className="muted">Immatriculation : {car.license_plate}</p>
              </div>
            </section>
            <ReservationForm key={car.id} car={car} />
          </div>
        )}
      </Feedback>
    </main>
  );
}
