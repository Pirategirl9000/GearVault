import React from 'react'

/**
 * An instance of {@link EquipmentCard}
 * @typedef {EquipmentCard} EquipmentCardComponent
 */

/**
 * Returns a reusable equipment display card component that shows information about an equipment product 
 * @todo Change this documentation
 * @param {Object} params All the parameters passed to this component
 * @param {Object} params.item The item to be displayed on the card
 * @param {Number} params.item.id The unique id of the item
 * @param {String} params.item.name The name of the item
 * @param {String} params.item.category The category of the item
 * @param {String} params.item.condition The condition of the item
 * @param {String} params.item.status The status of the item (available, rented or maintenance)
 * @param {Number} params.item.dailyRate The daily rate amount for the item
 * @param {String} params.item.description The description of the item
 * @param {Function} params.onEdit A function for what to do when the edit button is clicked (recives item)
 * @param {Function} params.onDelete A function for what to do when the delete buton is clicked (recives item.id)
 * @param {Function} params.onStatus A function for what to do when the status button is clicked (recieves item.id)
 * @returns A card containing information about a piece of equipment with the provided callbacks for when state needs changed
 */
export default function EquipmentCard({ item, onEdit, onDelete, onReserve }) {
  return (
    <article className="item-card">
      <div className="card-top">
        <span className="category">{item.category}</span>
        <span className={"status " + (item.available ? "available" : "rented")}>
          {item.available ? "Available" : "Unavailable"}
        </span>
      </div>
      <div className="equipment-icon">
        {/* set the equipment icon as an emoji using a ternary chain */}
        {item.category === "Camera" ? "📷" : item.category === "Audio" ? "🎙️" : item.category === "Lighting" ? "💡": "📽️"}
      </div>
      <h3>{item.name}</h3>
      <p>{item.notes}</p>
      <div className="meta">
        <span>Condition: {item.condition}</span>
        <strong>${item.dailyRate}/day</strong>
      </div>
      <div className="actions">
        <button onClick={() => onEdit(item)}>Edit</button>
        <button className="danger" onClick={() => onDelete(item._id)}>Delete</button>
        {onReserve && (
          <button disable={!item.available} onClick={() => onReserve(item)}>Reserve</button>
        )}
      </div>
    </article>
  );
}