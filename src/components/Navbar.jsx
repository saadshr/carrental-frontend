import React, { useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import authService from "../services/authService";
import { Brand, Icon } from "./UI";
export default function Navbar() {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false);
  const navigate = useNavigate(),
    location = useLocation();
  const logout = async () => {
    setBusy(true);
    try {
      await authService.logout();
    } catch (_) {
      /* Local credentials are cleared by the service. */
    } finally {
      setBusy(false);
      setOpen(false);
      navigate("/login");
    }
  };
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link
          to="/"
          aria-label="SaadRent accueil"
          onClick={() => setOpen(false)}
        >
          <Brand />
        </Link>
        <button
          className="mobile-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          Menu <Icon name={open ? "close" : "menu"} />
        </button>
        <nav
          id="main-nav"
          className={open ? "main-nav is-open" : "main-nav"}
          aria-label="Navigation principale"
          onClick={() => setOpen(false)}
        >
          <NavLink to="/" end>
            Accueil
          </NavLink>
          <NavLink
            to="/cars"
            className={location.pathname.startsWith("/cars") ? "active" : ""}
          >
            Nos véhicules
          </NavLink>
          <NavLink to="/dashboard">Mon espace</NavLink>
          {authService.isLoggedIn() ? (
            <>
              <NavLink to="/reservations">Réservations</NavLink>
              {authService.isAdmin() && (
                <NavLink to="/admin">Administration</NavLink>
              )}
              <button
                className="sr-btn-secondary"
                disabled={busy}
                onClick={logout}
              >
                {busy ? "Déconnexion…" : "Déconnexion"}
              </button>
            </>
          ) : (
            <Link className="sr-btn-secondary nav-login" to="/login">
              Connexion
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
