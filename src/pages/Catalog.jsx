import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import carService from "../services/carService";
import CarCard from "../components/CarCard";
import { categories, errorMessage, Feedback } from "../components/UI";
export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [cars, setCars] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [sort, setSort] = useState("recent"),
    [retry, setRetry] = useState(0);
  const query = params.toString();
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const timer = setTimeout(() => {
      carService
        .getAll(Object.fromEntries(new URLSearchParams(query)))
        .then((res) => {
          if (active) setCars(res.data);
        })
        .catch((e) => {
          if (active)
            setError(errorMessage(e, "Impossible de charger le catalogue."));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, retry]);
  const update = (name, value) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        value ? next.set(name, value) : next.delete(name);
        return next;
      },
      { replace: true },
    );
  const sorted = useMemo(
    () =>
      [...cars].sort((a, b) =>
        sort === "price-up"
          ? Number(a.price_per_day) - Number(b.price_per_day)
          : sort === "price-down"
            ? Number(b.price_per_day) - Number(a.price_per_day)
            : sort === "name"
              ? `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`)
              : 0,
      ),
    [cars, sort],
  );
  return (
    <main className="container catalog-page">
      <h1 className="display-title">Nos véhicules</h1>
      <div className="catalog-layout">
        <aside className="filter-rail" aria-label="Filtres véhicules">
          <label>
            Recherche marque/modèle
            <input
              className="sr-input"
              type="search"
              placeholder="Ex. : Renault Clio"
              value={params.get("search") || ""}
              onChange={(e) => update("search", e.target.value)}
            />
          </label>
          <label>
            Catégorie
            <select
              className="sr-input"
              value={params.get("type") || ""}
              onChange={(e) => update("type", e.target.value)}
            >
              <option value="">Toutes les catégories</option>
              {Object.entries(categories).map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Budget maximum (DH)
            <input
              className="sr-input"
              type="number"
              min="0"
              placeholder="Ex. : 600"
              value={params.get("max_price") || ""}
              onChange={(e) => update("max_price", e.target.value)}
            />
          </label>
          <label>
            Disponibilité
            <select
              className="sr-input"
              value={params.get("status") || ""}
              onChange={(e) => update("status", e.target.value)}
            >
              <option value="">Tous les véhicules</option>
              <option value="available">Disponible</option>
              <option value="rented">Louée</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </label>
          <button
            className="sr-btn-secondary"
            onClick={() => {
              setParams({});
              setSort("recent");
            }}
          >
            Réinitialiser
          </button>
        </aside>
        <section aria-label="Résultats véhicules">
          <div className="results-toolbar">
            <p aria-live="polite">
              {loading
                ? "Recherche…"
                : `${cars.length} véhicule${cars.length === 1 ? "" : "s"}`}
            </p>
            <label>
              Trier par
              <select
                className="sr-input"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="recent">Les plus récents</option>
                <option value="price-up">Prix croissant</option>
                <option value="price-down">Prix décroissant</option>
                <option value="name">Marque et modèle</option>
              </select>
            </label>
          </div>
          <Feedback
            loading={loading}
            error={error}
            onRetry={() => setRetry(retry + 1)}
          >
            {sorted.length ? (
              <div className="fleet-grid catalog-grid">
                {sorted.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            ) : (
              <div className="feedback">
                <h2>Aucun véhicule ne correspond.</h2>
                <p>Essayez une autre catégorie ou un budget plus large.</p>
                <button
                  className="sr-btn-secondary"
                  onClick={() => setParams({})}
                >
                  Effacer les filtres
                </button>
              </div>
            )}
          </Feedback>
        </section>
      </div>
    </main>
  );
}
