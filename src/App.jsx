import React, { useState, useEffect, useMemo } from "react";

import EquipmentCard from "./components/EquipmentCard.jsx";
import EquipmentForm from "./components/EquipmentForm.jsx";
import ReservationForm from "./components/ReservationForm.jsx";

import { getEquipment, createEquipment, updateEquipment, deleteEquipment} from "./services/equipmentApi.js";
import { getReservations, createReservation, returnReservation } from "./services/equipmentApi.js"

/**@import * as types from '../typedefs.js' */

/**
 * The valid statuses for a piece of equipment
 */
const statuses = ["Available", "Unavailable"];

/**
 * The driver code for the App, serves as the root component of the site
 * @returns {React.JSX.Element} The website
 */
export default function App() {
  // The equipment from the database
  const [equipment, setEquipment] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters.
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  //Preserve existing form state.
  const [editing, setEditing] = useState(null);  // This does not store booleans, it stores the object being edited. We use null since it's falsy and can act as a bool when we see fit
  const [showForm, setShowForm] = useState(false);

  const [success, setSuccess] = useState("");

  // States for reservations
  const [reservations, setReservations] = useState([]);
  const [reservationItem, setReservationItem] = useState(null);
  const [reservationError, setReservationError] = useState("");
  const [reservationsLoading, setReservationsLoading] = useState(true);
  const [returningId, setReturningId] = useState(null);

  /**
   * Converts the item available tag from a boolean to a descriptive string for the user and returns it
   * @param {Object} item The item whose status should be gotten
   * @returns {"Available" | "Rented"} whether the item is available or rented
   */
  function displayStatus(item) {
    return item.available ? "Available" : "Unavailable";
  }

  /**
   * Pulls in the equipment from the backend database
   */
  async function loadEquipment() {
    setLoading(true);
    setError("");

    try {
      const data = await getEquipment();
      setEquipment(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Pulls in the reservations from the backend database
   */
  async function loadReservations() {
    setReservationsLoading(true);
    setReservationError(true);

    try {
      const data = await getReservations();
      setReservations(data);
    } catch (err) {
      setReservationError(err.message);
    } finally {
      setReservationsLoading(false);
    }
  }

  /**
   * Handles reservations by sending a request to the api and refreshing the data
   * @param {types.ReservationBody} data The info about the new reservation
   */
  async function handleReserve(data) {
    await createReservation(data);

    setReservationItem(null);
    setSuccess("Reservation created successfully.");

    // Load in the newly updated reservations and equipment
    await Promise.all([
      loadEquipment(),
      loadReservations()
    ]);
  }

  async function handleReturn(id) {
    setReturningId(id);
    setReservationError("");

    try {
      await returnReservation(id);

      setSuccess("Equipment returned successfully");

      await Promise.all([
        loadEquipment(),
        loadReservations()
      ]);
    } catch (err) {
      setReservationError(err.message);
    } finally {
      setReturningId(null);
    }
  }

  // Pull in the equipment when app first mounts
  useEffect(() => {
    loadEquipment();
  }, []);

  // Pull in the reservations when app first mounts
  useEffect(() => {
    loadEquipment();
  }, []);

  // When the equipment changes refetch all the unique categories for products
  const categories = useMemo(() => {
    return ["All", ...new Set(equipment.map(item => item.category))];
  }, [equipment]);

  // When equipment or filters change, change what equipment should be displayed with the given filters
  const visible = useMemo(() => {
    return equipment.filter(item => {
      // Does some part of the name match the search?
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());

      // Does the category match?
      const matchesCategory = category === "All" || item.category === category;

      // Does the status match?
      const matchesStatus = status === "All" || displayStatus(item) === status;

      // Return it if it matches the filters
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [equipment, search, category, status]);

  /**
   * Shows the edit form for the item selected and allows editing
   * @param {import('./components/EquipmentCard.jsx').EquipmentCardComponent} item The equipment card to edit 
   */
  function edit(item) {
    setEditing(item);  // editing is not a boolean it's the object to be edited but null is falsy so it is used like a bool
    setShowForm(true);

    // Scroll to the top of the page where the form appears
    window.scrollTo({top: 0, behavior: "smooth"});
  }

  /**
   * Saves the current equipment item either by updating the equipment if updating or adding the equipment if adding new equipment
   * @param {types.Equipment | types.UEquipment} item The equipment item to add or update
   */
  async function save(item) {
    if (editing) {
      await updateEquipment(editing._id, item);
      setSuccess("Equipment updated successfully");
    } else {
      await createEquipment(item);
      setSuccess("Equipment created successfully");
    }

    setEditing(null);
    setShowForm(false);
    await loadEquipment()
  }

  /**
   * Removes the equipment item with a matching ID
   * @param {String} id The id of the item in the database
   */
  async function remove(id) {
    const confirmed = window.confirm("Delete this equipment item?");

    if (!confirmed) return;
    try {
      await deleteEquipment(id);
      setSuccess("Equipment deleted successfully");
      await loadEquipment();
    } catch (err) {
      setError(err.message);
    }
  }

  function cycle() {
    alert("Reservation status will be added Next.");
  }

  /** The current number of available equipment items */
  const availableCount = equipment.filter(item => item.available).length;

  /** The number of active reservations */
  const activeReservations = reservations.filter(item => item.status === "Active");

  /** The number of currently rented (unavailable) equipment items */
  const rentedCount = activeReservations.length;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          ▣ <span>GearVault</span>
        </div>

        <div className="side-label">WORKSPACE</div>

        <div className="nav active">
          ▦ &nbsp; Inventory
        </div>

        <div className="nav disabled">
          ▤ &nbsp; Rentals
          <small>Coming Friday</small>
        </div>

        <div className="nav disabled">
          ♙ &nbsp; Customers
          <small>Coming soon</small>
        </div>

        <div className="nav disabled">
          ⚙ &nbsp; Settings
        </div>

        <div className="sidebar-note">
          FULL-STACK MODE
          <br />
          <span>
            React + Express
            <br />
            MongoDB Persistence
          </span>
        </div>
      </aside>

      <main>
        <header>
          <div>
            <div className="eyebrow">
              EQUIPMENT MANAGEMENT
            </div>
            <h1>Inventory overview</h1>
            <p>Manage your rental equipment in one place.</p>
          </div>

          <button
            className="primary"
            onClick={() => {
              setEditing(null);  {/* This informs the form that it should populate with blank data */}
              setShowForm(value => !value);
            }}
          >
            + Add equipment
          </button>
        </header>

        <div className="notice">
          Full-stack mode: Equipment is retrieved
          from MongoDB through the Express API.
        </div>

        {success && (
          <p role="status" className="notice">{success}</p>
        )}

        <section className="stats">
          <div>
            <span>Total assets</span>
            <strong>{equipment.length}</strong>
          </div>
          <div>
            <span>Available</span>
            <strong>{availableCount}</strong>
          </div>
          <div>
            <span>Currently rented</span>
            <strong>{rentedCount}</strong>
          </div>
          <div>
            <span>Maintenance</span>
            <strong>0</strong>
          </div>
        </section>
        {showForm && (
          <EquipmentForm
            editing={editing}
            onSave={save}
            onCancel={() => {
              setEditing(null);
              setShowForm(false);
            }}
          />
        )}

        {reservationItem && (
          <ReservationForm
            key={reservationItem._id}
            equipment={reservationItem}
            onReserve={handleReserve}
            onCancel={() => setReservationItem(null)}
          />
        )}

        <section className="inventory">
          <div className="section-head">
            <div>
              <h2>Equipment catalog</h2>
              <p>
                {visible.length} of {equipment.length} items
              </p>
            </div>
            <button className="ghost" onClick={loadEquipment}>
              Refresh equipment
            </button>
          </div>
          <div className="filters">
            <input
              aria-label="Search equipment"
              placeholder="Search equipment..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select
              aria-label="Filter category"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {/* Map each unique category to an option element for the filter category select */}
              {categories.map(val => (<option key={val}>{val}</option>))}
            </select>
            <select
              aria-label="Filter status"
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              {/* Map each status to an option element for the filter status select */}
              {["All", ...statuses].map(val => (<option key={val}>{val}</option>))}
            </select>
          </div>

          {loading && <p>Loading equipment...</p>}

          {/* If there's an error alert the user and give them a button to re-pull the equipment from the database */}
          {error && (
            <div role="alert">
              <p>Error: {error}</p>
              <button onClick={loadEquipment}>
                Try again
              </button>
            </div>
          )}

          {/* If we finished loading and there wasn't an error we can now display the equipment */}
          {!loading && !error && (
            <>
              <div className="cards">
                {visible.map(item => ( // For every piece of equipment that is currently visible: render the card
                  <EquipmentCard
                    key={item._id}
                    item={item}
                    onEdit={edit}                     // When equipment card edit button is clicked we setEditing to this card's data
                    onDelete={remove}                 // When equipment card delete button is clicked delete this item
                    onReserve={setReservationItem}    // When equipment card reserve button is clicked set the reserved item to this one
                  />
                ))}
              </div>

              {visible.length === 0 && (
                <div className="empty">
                  No matching equipment found.
                  Try different filters.
                </div>
              )}
            </>
          )}
        </section>

        <section className="inventory">
          <div className="section-head">
            <div>
              <h2>Active reservations</h2>
              <p>Equipment currently checked out</p>
            </div>
            
            <button className="ghost" onClick={loadReservations}>
              Refresh reservations
            </button>
          </div>

          {reservationsLoading && <p>Loading reservations...</p>}

          {reservationError && (
            <div role="alert">
              <p>{reservationError}</p>
              <button onClick={loadReservations}>Try again</button>
            </div>
          )}

          {!reservationsLoading && !reservationError && (
            <>
              {reservations
                .filter(item => item.status === "Active")
                .map(item => (
                  <article className="item-card" key={item._id}>
                    <h3>{item.equipment?.name || "Unknown equipment"}</h3>
                    <p>Customer: {item.customerName}</p>
                    <p>Status: {item.status}</p>
                    <button className="primary" disabled={returningId === item._id} onClick={() => handleReturn(item._id)}>
                      {returningId === item._id ? "Returning..." : "Return equipment"}
                    </button>
                  </article>
                ))}
                {!reservations.some(item => item.status === "Active") && (
                  <p>No active reservations.</p>
                )}
            </>
          )}
        </section>

        <footer>
          GearVault · Full Stack Development · Full Integration Version 
        </footer>
      </main>
    </div>
  );
}
