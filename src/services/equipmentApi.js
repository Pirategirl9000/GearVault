/**@import * as types from '../../typedefs.js*/

/** The URL for the backend */
const API_URL = import.meta.env.VITE_API_URL;

/**
 * Sends a request to the backend API
 * @param {String} path The path relative to the backend
 * @param {Object} options The options for the request
 * @param {Object} options.headers Additional headers to append to the request (Content-Type="application/json" is automatically added)
 * @returns {Promise<any>} Whatever content was returned by the request
 */
async function apiRequest(path, options = {}) {
  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    }
  );

  if (!response.ok) {
    // The backend may attach messages to a JSON response indicating the error
    const errorData = await response.json().catch(() => ({}));

    // If the response didn't have a message for errors then default to just displaying the error code
    throw new Error(errorData.message || `HTTP error ${response.status}`);
  }

  // 204 would be no-content meaning whatever this action was it didn't have a response body to return
  if (response.status === 204)
    return null;

  // Return whatever we were given
  return response.json();
}

/**
 * Fetches all equipment from the data base and returns a promise containing the JSON response
 * @returns {Promise<types.Equipment[]>}
 */
export function getEquipment() {
  return apiRequest("/equipment");
}

/**
 * Tries to create a new piece of equipment given some object and returns the response from the server
 * @param {types.Equipment} item The new piece of equipment to add
 * @returns {Promise<types.Equipment>} The equipment that was created
 */
export function createEquipment(item) {
  return apiRequest("/equipment", {
    method: "POST",
    body: JSON.stringify(item)
  });
}

/**
 * Updates the equipment with a matching id into the passed item
 * @param {String} id The ID of the equipment to be updated 
 * @param {types.UEquipment} item The new item to replace it with
 * @returns {Promise<types.Equipment>} The newly updated item
 */
export function updateEquipment(id, item) {
  return apiRequest(`/equipment/${id}`, {
    method: "PUT",
    body: JSON.stringify(item)
  });
}

/**
 * Deletes the equipment with a matching id
 * @param {String} id The ID of the equipment to be deleted
 * @returns {Promise<types.Message>} A message indicating the deletion was successful
 */
export function deleteEquipment(id) {
  return apiRequest(`/equipment/${id}`, {
    method: "DELETE"
  });
}

/**
 * Returns all the reservations for equipment
 * @returns {Promise<types.Reservation[]} All the reservations in the database
 */
export function getReservations() {
  return apiRequest("/reservations");
}

/**
 * Creates and returns a new reservation
 * @param {types.ReservationBody} data The body containing the new reservation
 * @returns {Promise<types.Reservation>} The reservation that was created
 */
export function createReservation(data) {
  return apiRequest("/reservations", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

/**
 * Returns the reservation with a corresponding id
 * @param {String} id The reservation id to return
 * @returns {Promise<types.Reservation>} The reservation after being returned
 */
export function returnReservation(id) {
  return apiRequest(`/reservations/${id}/return`, {
    method: "PATCH"
  });
}