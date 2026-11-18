import React, { useState, useEffect, useMemo } from "react";

import EquipmentCard from "./components/EquipmentCard.jsx";
import EquipmentForm from "./components/EquipmentForm.jsx";
import { getEquipment, createEquipment, updateEquipment, deleteEquipment} from "./services/equipmentApi.js";

/**
 * The valid statuses for a piece of equipment
 */
const statuses = ["Available", "Rented", "Maintenance"];

/**
 * The driver code for the App, serves as the root component of the site
 * @returns The website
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

  /**
   * Converts the item available tag from a boolean to a descriptive string for the user and returns it
   * @param {Object} item The item whose status should be gotten
   * @returns {"Available" | "Rented"} whether the item is available or rented
   */
  function displayStatus(item) {
    return item.available ? "Available" : "Rented";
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

  // Pull in the equipment using the load function when app first mounts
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
   * @todo Document this
   * @param {} item 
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
   * @todo Document this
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

  /** The number of currently rented (unavailable) equipment items */
  const rentedCount = equipment.length - availableCount;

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
                    item={{
                      ...item,                        // grab all the basic item properties that don't need parsed
                      id: item._id,                   // Parse Mongo's '_id' to match the Card's 'id' that it expects
                      status: displayStatus(item),    // Parse the boolean status to be 'rented' or 'available'
                      description: item.notes || ""   // Parse Mongo's 'notes' to the cards 'description'
                    }}
                    onEdit={edit}                     // When equipment card edit button is clicked we setEditing to this card's data
                    onDelete={remove}                 // When equipment card delete button is clicked delete this item
                    onStatus={cycle}                  // When equipment card status button is clicked cycle the status of this item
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

        <footer>
          GearVault · Full Stack Development · Full Integration Version 
        </footer>
      </main>
    </div>
  );
}
