import React from "react";
import { categories, money, Status, VehicleImage } from "./UI";
export default function FleetTable({ cars, busy, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="sr-table">
        <thead>
          <tr>
            <th>Véhicule</th>
            <th>Immatriculation</th>
            <th>Catégorie</th>
            <th>Prix / jour</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {cars.length ? (
            cars.map((car) => (
              <tr key={car.id}>
                <td>
                  <div className="fleet-table-vehicle">
                    <div className="fleet-table-thumb">
                      <VehicleImage car={car} loading="lazy" />
                    </div>
                    <strong>
                      {car.brand} {car.model}
                    </strong>
                  </div>
                </td>
                <td>{car.license_plate}</td>
                <td>{categories[car.type] || car.type}</td>
                <td>{money(car.price_per_day)}</td>
                <td>
                  <Status value={car.status} />
                </td>
                <td>
                  <div className="flex gap-2">
                    <button
                      className="sr-btn-secondary"
                      disabled={busy}
                      onClick={() => onEdit(car)}
                    >
                      Modifier
                    </button>
                    <button
                      className="sr-btn-danger"
                      disabled={busy}
                      onClick={() => onDelete(car.id)}
                    >
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6">Aucun véhicule enregistré.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
