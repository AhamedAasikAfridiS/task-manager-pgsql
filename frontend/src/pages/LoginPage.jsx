import { CarFront, LogIn } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "demo@example.com", password: "DemoPass123!" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthScreen title="Sign in" subtitle="Vehicle operations workspace">
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="alert error">{error}</div>}
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={updateField} required />
        </label>
        <label>
          Password
          <input type="password" name="password" value={form.password} onChange={updateField} required />
        </label>
        <button className="icon-text-button primary full-width" disabled={submitting} type="submit">
          <LogIn size={18} />
          <span>{submitting ? "Signing in" : "Sign in"}</span>
        </button>
        <p className="auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthScreen>
  );
}

function AuthScreen({ title, subtitle, children }) {
  return (
    <main className="auth-screen">
      <section className="auth-panel">
        <div className="auth-brand">
          <span className="brand-mark">
            <CarFront size={24} />
          </span>
          <div>
            <strong>FleetOps</strong>
            <span>{subtitle}</span>
          </div>
        </div>
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  );
}
