import React from "react";
import { categories, Icon } from "./UI";
export default function SearchForm() {
  return (
    <form action="/cars" className="search-band">
      <label>
        Catégorie
        <select name="type" defaultValue="">
          <option value="">Toutes les catégories</option>
          {Object.entries(categories).map(([key, value]) => (
            <option key={key} value={key}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <label>
        Budget / jour
        <select name="max_price" defaultValue="">
          <option value="">Tous les budgets</option>
          <option value="300">Jusqu’à 300 DH</option>
          <option value="600">Jusqu’à 600 DH</option>
          <option value="1000">Jusqu’à 1 000 DH</option>
        </select>
      </label>
      <label>
        Disponibilité
        <select name="status" defaultValue="available">
          <option value="available">Disponibles maintenant</option>
          <option value="">Tous les véhicules</option>
        </select>
      </label>
      <button className="sr-btn-primary" type="submit">
        Trouver ma voiture <Icon />
      </button>
    </form>
  );
}
