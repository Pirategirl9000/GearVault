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
  description: "",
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

  // If they are currently editing a piece of equipment populate the form with the data from the piece of equipment otherwise fill it with default data
  useEffect(() => setForm(editing ? { ...editing } : blank), [editing]);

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
  function submit(e) {
    e.preventDefault();

    if (!form.name.trim() || Number(form.dailyRate) <= 0) return;

    // Call whatever function handles the save of the form, if in editing mode this should edit an item otherwise it should add a piece of equipment
    onSave({
      ...form,
      name: form.name.trim(),
      dailyRate: Number(form.dailyRate),
    });

    // If an item wasn't passed to edit then we are adding a piece of equipment so we shouldn't clear the form after they submit in case they want to make more alterations
    if (!editing) setForm(blank);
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

        {/* Select the status of the equipment (available, rented, maintenance) */}
        <label>
          Status
          <select name="status" value={form.status} onChange={update}>
            {["Available", "Rented", "Maintenance"].map((c) => (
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
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={update}
        />
      </label>

      {/* Display button(s) for actions depending on whether they are editing (cancel or save changes) or adding a product (add equipment) */}
      {/* The submit function above handles saving or adding */}
      <div className="form-actions">
        <button className="primary" type="submit">
          {editing ? "Save changes" : "Add equipment"}
        </button>
        {editing && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
