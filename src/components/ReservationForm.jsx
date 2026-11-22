import React, { useState } from 'react';

/**@import * as types from '../../typedefs.js*/

/**
 * Form for handling reservations of equipment
 * @param {types.Equipment[]} equipment The equipment being reserved
 * @param {Function} onReserve Function to execute when equipment is reserved, is passed the equipmentId and customerName trimmed
 * @param {Function} onCancel Function to execute when form submission is cancelled
 */
export default function ReservationForm({equipment, onReserve, onCancel}) {
    const [customerName, setCustomerName] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    /**
     * Submits the form by creating a reservation
     * @param {Event} event The event tied to this function call 
     */
    async function submit(event) {
        event.preventDefault();

        if (!customerName.trim()) {
            setError("Customer name is required.");
            return;
        }

        setSaving(true);
        setError("");
        
        // Try to reserve the equipment
        try {
            await onReserve({
                equipmentId: equipment._id,
                customerName: customerName.trim()
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="form" onSubmit={submit}>  {/* Submission triggers a reservation to be created */}
            <h2>Reserve {equipment.name}</h2>
            <p>Daily rental rate: ${equipment.dailyRate}</p>
            <label>
                Customer name
                <input value={customerName} onChange={e => setCustomerName(e.target.value)} required></input>
            </label>
            {error && (<p role="alert" className="error">{error}</p>)}

            <div className="form-actions">
                <button className="primary" type="submit" disabled={saving}>
                    {saving ? "Reserving..." : "Confirm reservation"}
                </button>
                <button type="button" onClick={onCancel} disable={saving}>
                    Cancel
                </button>
            </div>
        </form>
    );
}