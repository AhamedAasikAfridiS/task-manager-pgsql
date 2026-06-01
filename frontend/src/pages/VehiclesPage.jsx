import { Edit3, Plus, RefreshCcw, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { createVehicle, deleteVehicle, listVehicles, updateVehicle } from "../api/vehicles";
import StatusBadge from "../components/StatusBadge";
import VehicleForm from "../components/VehicleForm";

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadVehicles(filter = statusFilter) {
    setLoading(true);
    setError("");
    try {
      setVehicles(await listVehicles(filter));
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load vehicles");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVehicles(statusFilter);
  }, [statusFilter]);

  const filteredVehicles = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return vehicles;
    return vehicles.filter((vehicle) => {
      return [vehicle.make, vehicle.model, vehicle.registration_number, vehicle.color]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term));
    });
  }, [search, vehicles]);

  function startCreate() {
    setSelectedVehicle(null);
    setFormOpen(true);
  }

  function startEdit(vehicle) {
    setSelectedVehicle(vehicle);
    setFormOpen(true);
  }

  async function handleSubmit(payload) {
    setSubmitting(true);
    setError("");
    try {
      if (selectedVehicle) {
        await updateVehicle(selectedVehicle.id, payload);
      } else {
        await createVehicle(payload);
      }
      setFormOpen(false);
      setSelectedVehicle(null);
      await loadVehicles();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to save vehicle");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(vehicle) {
    const confirmed = window.confirm(`Delete ${vehicle.registration_number}?`);
    if (!confirmed) return;

    setError("");
    try {
      await deleteVehicle(vehicle.id);
      await loadVehicles();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete vehicle");
    }
  }

  return (
    <section className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Fleet records</p>
          <h1>Vehicles</h1>
        </div>
        <button className="icon-text-button primary" type="button" onClick={startCreate}>
          <Plus size={18} />
          <span>Add vehicle</span>
        </button>
      </header>

      {error && <div className="alert error">{error}</div>}

      <section className="toolbar">
        <label className="search-box">
          <Search size={18} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search vehicles" />
        </label>

        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="assigned">Assigned</option>
          <option value="maintenance">Maintenance</option>
          <option value="sold">Sold</option>
        </select>

        <button className="icon-button secondary" type="button" onClick={() => loadVehicles()} title="Refresh">
          <RefreshCcw size={18} />
        </button>
      </section>

      <div className="vehicles-layout">
        <section className="content-panel table-panel">
          <div className="panel-header">
            <div>
              <h2>Vehicle inventory</h2>
              <p>{loading ? "Loading records" : `${filteredVehicles.length} visible records`}</p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Registration</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Color</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((vehicle) => (
                  <tr key={vehicle.id}>
                    <td>
                      <strong>
                        {vehicle.make} {vehicle.model}
                      </strong>
                      <span>{vehicle.notes || "No notes"}</span>
                    </td>
                    <td>{vehicle.registration_number}</td>
                    <td>{vehicle.year}</td>
                    <td>
                      <StatusBadge status={vehicle.status} />
                    </td>
                    <td>{vehicle.color || "-"}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button secondary" type="button" onClick={() => startEdit(vehicle)} title="Edit">
                          <Edit3 size={17} />
                        </button>
                        <button className="icon-button danger" type="button" onClick={() => handleDelete(vehicle)} title="Delete">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && filteredVehicles.length === 0 && <div className="empty-state">No matching vehicles.</div>}
        </section>

        {formOpen && (
          <VehicleForm
            selectedVehicle={selectedVehicle}
            onCancel={() => {
              setFormOpen(false);
              setSelectedVehicle(null);
            }}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        )}
      </div>
    </section>
  );
}
