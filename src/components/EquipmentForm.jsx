import React, { useState, useEffect } from "react";

/**
 * Default inputs for the form state
 */
const blank = {
  name: "",
  category: "Camera",
  condition: "Excellent",
  status: "Available",
  dailyRate: "",
  notes: "",
};

/**
 * Returns an object for editing or adding equipment
 * @param {Object} params All the props passed to the form
 * @param {Object} params.editing The item we are editing if it exists
 * @param {Function} params.onSave A function for handling when the form is saved, is passed the data for the new equipment object as an Object
 * @param {Function} params.onCancel A function for handling when the form is cancelled instead of submitted
 * @returns A modularized form object for handling creation and editing of equipment products
 */
export default function EquipmentForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // If they are currently editing a piece of equipment populate the form with the data from the piece of equipment otherwise fill it with default data
  useEffect(() => {
    setForm(
      editing ? {
        name: editing.name,
        category: editing.category,
        condition: editing.condition,
        dailyRate: editing.dailyRate,
        notes: editing.notes || ""
      } : {...blank}
    )

    setError("");
  }, [editing]);

  /**
   * Triggers when the inputs for the form change, causes the form state to change
   * @param {Event} e The event sent by the input that changed
   */
  function update(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  /**
   * A function for handling form submits
   * @param {Event} e The event that was fired by the form 
   */
  async function submit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Equipment name is required");
      return;
    }

    const rate = Number(form.dailyRate);

    if (!Number.isFinite(rate) || rate < 0) {
      setError("Daiy rate must be zero or greater");
      return;
    }

    setSaving(true);
    setError("");

    // Call whatever function handles the save of the form, if in editing mode this should edit an item otherwise it should add a piece of equipment
    try {
      await onSave({
        name: form.name.trim(),
        category: form.category,
        condition: form.condition,
        dailyRate: rate,
        notes: form.notes
      });

      if (!editing)
        setForm({...blank});
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }


  return (
    <form onSubmit={submit} className="form">
      <h2>{editing ? "Edit equipment" : "Add equipment"}</h2>
      <label>
        Name
        <input name="name" value={form.name} onChange={update} required />
      </label>
      <div className="form-grid">

        {/* Select category the equipment belongs to */}
        <label>
          Category
          <select name="category" value={form.category} onChange={update}>
            {["Camera", "Audio", "Lighting", "Projector", "Other"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        {/* Select condition the equipment is in */}
        <label>
          Condition
          <select name="condition" value={form.condition} onChange={update}>
            {["Excellent", "Good", "Fair"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        {/* Input the daily rate for the piece of equipment */}
        <label>
          Daily rate ($)
          <input
            name="dailyRate"
            type="number"
            min="1"
            step="0.01"
            value={form.dailyRate}
            onChange={update}
            required
          />
        </label>
      </div> {/* This is the end of the grid alignment of inputs for the form */}

      {/* Give a description for the piece of equipment */}
      <label>
        Notes
        <textarea
          name="notes"
          value={form.notes}
          onChange={update}
        />
      </label>

      {/* If error was encountered inform the user on the form */}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      {/* Display button(s) for actions depending on whether they are editing (cancel or save changes) or adding a product (add equipment) */}
      {/* The submit function above handles saving or adding */}
      <div className="form-actions">
        <button className="primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Save changes" : "Add equipment"}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
