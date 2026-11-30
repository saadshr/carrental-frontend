import React, { useState, useEffect } from "react";
import carService from "../services/carService";
import reservationService from "../services/reservationService";
import { errorMessage, Feedback, Status, Icon } from "../components/UI";
import FleetTable from "../components/FleetTable";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [cars, setCars] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [tab, setTab] = useState("stats");
  const [showForm, setShowForm] = useState(false);
  const [editCar, setEditCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [form, setForm] = useState({
    brand: "",
    model: "",
    license_plate: "",
    type: "standard",
    price_per_day: "",
    seats: 5,
    description: "",
    image: "",
    status: "available",
  });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, carsRes, reservationsRes] = await Promise.all([
        reservationService.getAdminDashboard(),
        carService.getAll(),
        reservationService.getAllReservations(),
      ]);
      setStats(statsRes.data);
      setCars(carsRes.data);
      setReservations(reservationsRes.data);
    } catch (e) {
      setError(errorMessage(e, "Impossible de charger l’administration."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setTab("cars");
    setActionError("");
    setEditCar(null);
    setForm({
      brand: "",
      model: "",
      license_plate: "",
      type: "standard",
      price_per_day: "",
      seats: 5,
      description: "",
      image: "",
      status: "available",
    });
    setShowForm(true);
  };

  const openEdit = (car) => {
    setTab("cars");
    setActionError("");
    setEditCar(car);
    setForm({ ...car });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    setActionError("");
    try {
      const payload = {
        ...form,
        seats: Number(form.seats),
        price_per_day: Number(form.price_per_day),
      };
      if (editCar) {
        const res = await carService.update(editCar.id, payload);
        setCars(cars.map((c) => (c.id === editCar.id ? res.data : c)));
      } else {
        const res = await carService.create(payload);
        setCars([res.data, ...cars]);
      }
      setShowForm(false);
      await load();
    } catch (err) {
      setActionError(
        errorMessage(err, "Impossible d’enregistrer le véhicule."),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette voiture ?")) return;
    setBusy(true);
    setActionError("");
    try {
      await carService.delete(id);
      setCars(cars.filter((c) => c.id !== id));
      await load();
    } catch (err) {
      setActionError(errorMessage(err, "Impossible de supprimer ce véhicule."));
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async (id) => {
    setBusy(true);
    setActionError("");
    try {
      await reservationService.confirm(id);
      await load();
    } catch (err) {
      setActionError(
        errorMessage(err, "Impossible de confirmer la réservation."),
      );
    } finally {
      setBusy(false);
    }
  };

  const availabilityRate = stats
    ? Math.round((stats.available_cars / Math.max(stats.total_cars, 1)) * 100)
    : 0;
  const rentedRate = stats
    ? Math.round((stats.rented_cars / Math.max(stats.total_cars, 1)) * 100)
    : 0;

  return (
    <main className="sr-page">
      <div className="admin-heading">
        <div>
          <h1 className="sr-section-title mt-2">Gestion SaadRent</h1>
          <p className="sr-section-subtitle">
            Pilotage du parc automobile, des revenus et des réservations.
          </p>
        </div>
        <button onClick={openAdd} className="sr-btn-primary admin-add">
          Ajouter un véhicule
        </button>
        <img className="admin-banner" src="/images/saadrent-drive.jpg" alt="" />
      </div>

      <div className="page-tabs admin-tabs">
        {[
          ["stats", "Vue d’ensemble"],
          ["cars", "Véhicules"],
          ["reservations", "Réservations"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={tab === key ? "active" : ""}
            aria-pressed={tab === key}
          >
            {label}
          </button>
        ))}
      </div>

      {actionError && (
        <p className="inline-error" role="alert">
          {actionError}
        </p>
      )}
      <Feedback loading={loading} error={error} onRetry={load} />

      {tab === "stats" && stats && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Voitures totales", stats.total_cars, "Parc actif"],
              [
                "Disponibles",
                stats.available_cars,
                `${availabilityRate}% du parc`,
              ],
              [
                "Réservations",
                stats.total_reservations,
                `${stats.pending_reservations} en attente`,
              ],
              [
                "Revenus confirmés",
                `${stats.total_revenue} DH`,
                `${stats.total_users} clients`,
              ],
            ].map(([label, value, hint], index) => (
              <div
                key={label}
                className="sr-kpi"
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <p className="kpi-label">
                  <Icon name={["car", "check", "calendar", "coins"][index]} />
                  {label}
                </p>
                <div className="mt-3 text-3xl font-black text-slate-950">
                  {value}
                </div>
                <p className="mt-2 text-xs font-medium text-slate-400">
                  {hint}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="sr-panel p-5 lg:col-span-5">
              <h2 className="text-lg font-bold text-slate-900">
                Occupation du parc
              </h2>
              <p className="mb-6 text-sm text-slate-500">
                Disponibilité et voitures louées.
              </p>
              <div className="space-y-5">
                <div>
                  <div className="mb-2 flex justify-between text-sm font-semibold text-slate-600">
                    <span>Maintenance</span>
                    <span>
                      {cars.filter((c) => c.status === "maintenance").length}{" "}
                      véhicule(s)
                    </span>
                  </div>
                  <div className="sr-progress-track">
                    <div
                      className="sr-progress-fill"
                      style={{
                        width: `${(cars.filter((c) => c.status === "maintenance").length / Math.max(cars.length, 1)) * 100}%`,
                        background: "#777b7c",
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex justify-between text-sm font-semibold text-slate-600">
                    <span>Disponibles</span>
                    <span>{availabilityRate}%</span>
                  </div>
                  <div className="sr-progress-track">
                    <div
                      className="sr-progress-fill"
                      style={{ width: `${availabilityRate}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex justify-between text-sm font-semibold text-slate-600">
                    <span>Louées</span>
                    <span>{rentedRate}%</span>
                  </div>
                  <div className="sr-progress-track">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-700"
                      style={{ width: `${rentedRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="sr-panel overflow-hidden lg:col-span-7">
              <div className="border-b border-slate-200 p-5">
                <h2 className="text-lg font-bold text-slate-900">
                  Dernières réservations
                </h2>
                <p className="text-sm text-slate-500">
                  Suivi opérationnel récent.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="sr-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Voiture</th>
                      <th>Statut</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_reservations.map((r) => (
                      <tr key={r.id}>
                        <td>{r.user?.name || "-"}</td>
                        <td className="font-semibold">
                          {r.car?.brand} {r.car?.model}
                        </td>
                        <td>
                          <Status value={r.status} />
                        </td>
                        <td className="font-bold text-emerald-700">
                          {r.total_price} DH
                        </td>
                      </tr>
                    ))}
                    {stats.recent_reservations.length === 0 && (
                      <tr>
                        <td colSpan="4">Aucune réservation récente.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
          <section className="sr-panel admin-management overflow-hidden">
            <div className="section-heading admin-table-heading">
              <h2>Gestion des véhicules</h2>
              <button className="text-link" onClick={() => setTab("cars")}>
                Gérer la flotte <Icon />
              </button>
            </div>
            <FleetTable
              cars={cars.slice(0, 4)}
              busy={busy}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          </section>
        </>
      )}

      {tab === "cars" && (
        <section className="sr-panel overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Gestion des voitures
              </h2>
              <p className="text-sm text-slate-500">
                {cars.length} véhicules enregistrés.
              </p>
            </div>
            <button onClick={openAdd} className="sr-btn-primary">
              Ajouter
            </button>
          </div>

          {showForm && (
            <div className="admin-form">
              <h3 className="mb-4 font-bold text-slate-900">
                {editCar ? "Modifier la voiture" : "Ajouter une voiture"}
              </h3>
              <form
                onSubmit={handleSave}
                className="grid grid-cols-1 gap-3 md:grid-cols-4"
              >
                <label>
                  Marque
                  <input
                    className="sr-input"
                    value={form.brand}
                    onChange={(e) =>
                      setForm({ ...form, brand: e.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Modèle
                  <input
                    className="sr-input"
                    value={form.model}
                    onChange={(e) =>
                      setForm({ ...form, model: e.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Immatriculation
                  <input
                    className="sr-input"
                    value={form.license_plate}
                    onChange={(e) =>
                      setForm({ ...form, license_plate: e.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Catégorie
                  <select
                    className="sr-input"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="economy">Économique</option>
                    <option value="standard">Standard</option>
                    <option value="luxury">Luxe</option>
                    <option value="suv">SUV</option>
                  </select>
                </label>
                <label>
                  Prix / jour (DH)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="sr-input"
                    value={form.price_per_day}
                    onChange={(e) =>
                      setForm({ ...form, price_per_day: e.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Places
                  <input
                    type="number"
                    min="2"
                    max="9"
                    required
                    className="sr-input"
                    value={form.seats}
                    onChange={(e) =>
                      setForm({ ...form, seats: e.target.value })
                    }
                  />
                </label>
                <label>
                  Statut
                  <select
                    className="sr-input"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option value="available">Disponible</option>
                    <option value="rented">Louée</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </label>
                <label>
                  URL de la photo
                  <input
                    type="url"
                    className="sr-input"
                    value={form.image || ""}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                  />
                </label>
                <label className="md:col-span-3">
                  Description
                  <textarea
                    className="sr-input"
                    value={form.description || ""}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </label>
                <button
                  type="submit"
                  className="sr-btn-primary"
                  disabled={busy}
                >
                  {busy ? "Enregistrement…" : editCar ? "Modifier" : "Créer"}
                </button>
                <button
                  type="button"
                  className="sr-btn-secondary"
                  disabled={busy}
                  onClick={() => setShowForm(false)}
                >
                  Fermer
                </button>
              </form>
            </div>
          )}

          <FleetTable
            cars={cars}
            busy={busy}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        </section>
      )}

      {tab === "reservations" && (
        <section className="sr-panel overflow-hidden">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-lg font-bold text-slate-900">Réservations</h2>
            <p className="text-sm text-slate-500">
              {reservations.length} opérations enregistrées.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="sr-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Voiture</th>
                  <th>Période</th>
                  <th>Prix</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r.id}>
                    <td>{r.user?.name || "-"}</td>
                    <td className="font-semibold">
                      {r.car?.brand} {r.car?.model}
                    </td>
                    <td>
                      {new Date(r.start_date).toLocaleDateString()} -{" "}
                      {new Date(r.end_date).toLocaleDateString()}
                    </td>
                    <td className="font-bold text-emerald-700">
                      {r.total_price} DH
                    </td>
                    <td>
                      <Status value={r.status} />
                    </td>
                    <td>
                      {r.status === "pending" ? (
                        <button
                          className="sr-btn-primary px-3 py-1"
                          disabled={busy}
                          onClick={() => handleConfirm(r.id)}
                        >
                          Confirmer
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400">
                          Aucune
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {reservations.length === 0 && (
                  <tr>
                    <td colSpan="6">Aucune réservation enregistrée.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}

export default AdminDashboard;
