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

    async function submit(event) {
        event.preventDefault();

        if (!customerName.trim()) {
            setError("Customer name is required.");
            return;
        }

        setSaving(true);
        setError("");
        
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
        <form className="form" onSubmit={submit}>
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