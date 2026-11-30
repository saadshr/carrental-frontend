import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import authService from "../services/authService";
import { Brand, errorMessage, Icon } from "./UI";
export default function AuthPage({ register = false }) {
  const navigate = useNavigate(),
    location = useLocation();
  const returnTo =
    location.state?.from ||
    new URLSearchParams(location.search).get("returnTo");
  const from =
    typeof returnTo === "string" && /^\/(?![\/\\])/.test(returnTo)
      ? returnTo
      : "/dashboard";
  const [form, setForm] = useState({
      name: "",
      email: "",
      password: "",
      phone: "",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (register) {
        const res = await authService.register(form);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
      } else {
        await authService.login({ email: form.email, password: form.password });
      }
      navigate(from, { replace: true });
    } catch (e) {
      setError(
        errorMessage(
          e,
          register
            ? "Impossible de créer votre compte. Veuillez réessayer."
            : "Impossible de vous connecter. Vérifiez vos identifiants et réessayez.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };
  const field = (key, label, type, autoComplete) => (
    <label>
      {label}
      <input
        className="sr-input"
        name={key}
        type={type}
        autoComplete={autoComplete}
        required={key !== "phone"}
        minLength={key === "password" && register ? 6 : undefined}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </label>
  );
  return (
    <main className="container auth-layout">
      <div className="auth-image">
        <img
          src="/images/saadrent-drive.jpg"
          alt="Une escapade sur la côte marocaine"
        />
      </div>
      <section className="auth-form">
        <h1>
          {register ? "Créer un compte" : "Connexion"}
          {!register && <Brand />}
        </h1>
        <p className="muted">
          {register
            ? "Votre prochain voyage commence ici."
            : "Retrouvez vos réservations et prenez la route."}
        </p>
        {error && (
          <p className="inline-error" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={submit}>
          {register && field("name", "Nom complet", "text", "name")}
          {field("email", "Email", "email", "email")}
          {field(
            "password",
            "Mot de passe",
            "password",
            register ? "new-password" : "current-password",
          )}
          {register && field("phone", "Téléphone (optionnel)", "tel", "tel")}
          <button className="sr-btn-primary" disabled={busy}>
            {busy
              ? "Veuillez patienter…"
              : register
                ? "Créer mon compte"
                : "Se connecter"}
            <Icon />
          </button>
        </form>
        <div className="auth-switch">
          <p>
            {register
              ? "Vous avez déjà un compte ?"
              : "Vous n’avez pas encore de compte ?"}
          </p>
          <Link
            className="sr-btn-secondary"
            state={{ from }}
            to={register ? "/login" : "/register"}
          >
            {register ? "Se connecter" : "S’inscrire"}
          </Link>
        </div>
      </section>
    </main>
  );
}
