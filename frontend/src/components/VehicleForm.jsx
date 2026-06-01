import { Save, X } from "lucide-react";
import { useEffect, useState } from "react";

const initialForm = {
  make: "",
  model: "",
  year: new Date().getFullYear(),
  registration_number: "",
  color: "",
  status: "available",
  notes: ""
};

export default function VehicleForm({ selectedVehicle, onCancel, onSubmit, submitting }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (selectedVehicle) {
      setForm({
        make: selectedVehicle.make,
        model: selectedVehicle.model,
        year: selectedVehicle.year,
        registration_number: selectedVehicle.registration_number,
        color: selectedVehicle.color || "",
        status: selectedVehicle.status,
        notes: selectedVehicle.notes || ""
      });
    } else {
      setForm(initialForm);
    }
  }, [selectedVehicle]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "year" ? Number(value) : value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      ...form,
      color: form.color || null,
      notes: form.notes || null
    });
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit}>
      <div className="form-header">
        <div>
          <h2>{selectedVehicle ? "Edit vehicle" : "Add vehicle"}</h2>
          <p>{selectedVehicle ? selectedVehicle.registration_number : "Create a fleet record"}</p>
        </div>
        <button className="icon-button ghost" type="button" onClick={onCancel} title="Close">
          <X size={18} />
        </button>
      </div>

      <div className="form-grid">
        <label>
          Make
          <input name="make" value={form.make} onChange={updateField} required minLength="2" />
        </label>
        <label>
          Model
          <input name="model" value={form.model} onChange={updateField} required />
        </label>
        <label>
          Year
          <input name="year" type="number" min="1980" max="2100" value={form.year} onChange={updateField} required />
        </label>
        <label>
          Registration
          <input name="registration_number" value={form.registration_number} onChange={updateField} required />
        </label>
        <label>
          Color
          <input name="color" value={form.color} onChange={updateField} />
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={updateField}>
            <option value="available">Available</option>
            <option value="assigned">Assigned</option>
            <option value="maintenance">Maintenance</option>
            <option value="sold">Sold</option>
          </select>
        </label>
      </div>

      <label>
        Notes
        <textarea name="notes" rows="4" value={form.notes} onChange={updateField} />
      </label>

      <div className="form-actions">
        <button className="icon-text-button secondary" type="button" onClick={onCancel}>
          <X size={17} />
          <span>Cancel</span>
        </button>
        <button className="icon-text-button primary" type="submit" disabled={submitting}>
          <Save size={17} />
          <span>{submitting ? "Saving" : "Save"}</span>
        </button>
      </div>
    </form>
  );
}
