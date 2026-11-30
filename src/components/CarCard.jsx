import React from "react";
import { Link } from "react-router-dom";
import { categories, Icon, money, Status, VehicleImage } from "./UI";
export default function CarCard({ car }) {
  return (
    <article className="vehicle-listing">
      <Link
        to={`/cars/${car.id}`}
        className="vehicle-media"
        aria-label={`Découvrir ${car.brand} ${car.model}`}
      >
        <VehicleImage car={car} loading="lazy" />
      </Link>
      <div className="vehicle-heading">
        <h3>
          <Link to={`/cars/${car.id}`}>
            {car.brand} {car.model}
          </Link>
        </h3>
        <Status value={car.status} />
      </div>
      <div className="vehicle-meta">
        <span>
          <Icon name="car" />
          {categories[car.type] || car.type}
        </span>
        <span>
          <Icon name="person" />
          {car.seats} places
        </span>
      </div>
      <div className="vehicle-bottom">
        <p>
          <strong>{money(car.price_per_day)}</strong>
          <span> / jour</span>
        </p>
        <Link to={`/cars/${car.id}`} className="text-link">
          Voir le véhicule <Icon />
        </Link>
      </div>
    </article>
  );
}
