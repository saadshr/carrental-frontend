import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import carService from "../services/carService";
import CarCard from "../components/CarCard";
import SearchForm from "../components/SearchForm";
import { categories, errorMessage, Feedback, Icon } from "../components/UI";
export default function Home() {
  const [cars, setCars] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await carService.getAll({ status: "available" });
      setCars(res.data);
    } catch (e) {
      setError(
        errorMessage(
          e,
          "Le catalogue est momentanément indisponible. Veuillez réessayer.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  return (
    <main>
      <section className="hero container">
        <div className="hero-copy">
          <h1>La route vous appartient.</h1>
          <p>
            Une citadine pour le quotidien. Un SUV pour l’évasion. Trouvez la
            voiture qui accompagne vos envies.
          </p>
          <span className="hero-rule" />
        </div>
        <div className="hero-media">
          <img
            src="/images/saadrent-drive.jpg"
            alt="Berline argentée devant une architecture marocaine et des palmiers"
            fetchPriority="high"
          />
        </div>
      </section>
      <div className="container search-container">
        <SearchForm />
        <div className="trust-strip">
          <span>
            <Icon name="coins" />
            Prix en DH
          </span>
          <span>
            <Icon name="calendar" />
            Disponibilité en temps réel
          </span>
          <span>
            <Icon name="screen" />
            Réservation en ligne
          </span>
        </div>
      </div>
      <section className="container home-selection">
        <div className="section-heading">
          <h2>Notre sélection</h2>
          <Link className="text-link" to="/cars">
            Voir tous les véhicules <Icon />
          </Link>
        </div>
        <Feedback loading={loading} error={error} onRetry={load}>
          {cars.length ? (
            <div className="fleet-grid featured-grid">
              {cars.slice(0, 3).map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <div className="feedback">
              Aucun véhicule disponible pour le moment.{" "}
              <Link className="text-link" to="/cars">
                Consulter la flotte <Icon />
              </Link>
            </div>
          )}
        </Feedback>
      </section>
      <section className="category-band">
        <div className="container">
          <h2>À chaque envie, sa voiture.</h2>
          <div className="category-links">
            {Object.entries(categories).map(([key, label]) => (
              <Link key={key} to={`/cars?type=${key}`}>
                {label}
                <Icon />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
