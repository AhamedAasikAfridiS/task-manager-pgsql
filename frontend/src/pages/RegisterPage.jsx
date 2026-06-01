import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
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
      await register(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to create account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-panel">
        <div className="auth-brand compact">
          <strong>FleetOps</strong>
          <span>Vehicle demo</span>
        </div>
        <h1>Create account</h1>
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="alert error">{error}</div>}
          <label>
            Full name
            <input name="full_name" value={form.full_name} onChange={updateField} required minLength="2" />
          </label>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={updateField} required />
          </label>
          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={updateField} required minLength="8" />
          </label>
          <button className="icon-text-button primary full-width" disabled={submitting} type="submit">
            <UserPlus size={18} />
            <span>{submitting ? "Creating" : "Create account"}</span>
          </button>
          <p className="auth-switch">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
