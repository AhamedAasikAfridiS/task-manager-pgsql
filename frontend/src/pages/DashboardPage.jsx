import { Activity, CarFront, CheckCircle2, Wrench } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { listVehicles } from "../api/vehicles";
import StatusBadge from "../components/StatusBadge";

export default function DashboardPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadVehicles() {
      try {
        setVehicles(await listVehicles());
      } catch (err) {
        setError(err.response?.data?.detail || "Unable to load dashboard data");
      } finally {
        setLoading(false);
      }
    }

    loadVehicles();
  }, []);

  const stats = useMemo(() => {
    const available = vehicles.filter((vehicle) => vehicle.status === "available").length;
    const maintenance = vehicles.filter((vehicle) => vehicle.status === "maintenance").length;
    return { total: vehicles.length, available, maintenance };
  }, [vehicles]);

  return (
    <section className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Operations</p>
          <h1>Dashboard</h1>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="stats-grid">
        <StatCard icon={<CarFront size={22} />} label="Total vehicles" value={stats.total} />
        <StatCard icon={<CheckCircle2 size={22} />} label="Available" value={stats.available} />
        <StatCard icon={<Wrench size={22} />} label="Maintenance" value={stats.maintenance} />
      </div>

      <section className="content-panel">
        <div className="panel-header">
          <div>
            <h2>Recent vehicles</h2>
            <p>{loading ? "Loading records" : `${vehicles.length} fleet records`}</p>
          </div>
          <Activity size={20} />
        </div>

        <div className="compact-list">
          {vehicles.slice(0, 5).map((vehicle) => (
            <div className="compact-row" key={vehicle.id}>
              <div>
                <strong>
                  {vehicle.make} {vehicle.model}
                </strong>
                <span>{vehicle.registration_number}</span>
              </div>
              <StatusBadge status={vehicle.status} />
            </div>
          ))}
          {!loading && vehicles.length === 0 && <div className="empty-state">No vehicles registered yet.</div>}
        </div>
      </section>
    </section>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <article className="stat-card">
      <span className="stat-icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </article>
  );
}
