import express from "express";
import mongoose from "mongoose";

import Equipment from "../models/equipment.js";
import Reservation from "../models/reservation.js";

/**@import * as types from '../../typedefs.js*/

const router = express.Router();

/**
 * Responds to GET request by sending all the reservations stored
 * @type {types.GETRoute}
 * @mountpoint /
 * @throws {types.Message} 500
 * @returns {types.ReservedEquipment[]} All the reservations currently stored
 */
router.get("/", async (req, res) => {
    try {
        const reservations = await Reservation.find()               // Grab the reservations
            .populate("equipment", "name category dailyRate")       // Replace the equipment id with the name, category, and dailyRate of the equipment
            .sort({ reservedAt: -1 });                              // Sort by most recently reserved

        res.json(reservations);
    } catch (err) {
        console.error(err);
        res.status(500).json({message: "Unable to retrieve reservations"});
    }
});

/**
 * Attempts to create a reservation for the given equipment and customer
 * @type {types.POSTRoute}
 * @mountpoint /
 * @param {types.ReservationBody} jsonbody The JSON body of the post request containing info for creating reservation
 * @throws {types.Message} 400 | 409 | 500
 * @returns {types.Reservation}
 */
router.post("/" , async (req, res) => {
    const { equipmentId, customerName } = req.body;

    if (!mongoose.isValidObjectId(equipmentId))
        return res.status(400).json({message: "Invalid equipment ID"});

    if (typeof customerName !== "string" || !customerName.trim())
        return res.status(400).json({message: "Customer name is required"});

    try {
        let newReservation;

        // we update both equipment and reservation documents so we need to make sure both update or neither
        await mongoose.connection.transaction(async session => {
            const item = await Equipment.findOneAndUpdate({
                _id: equipmentId,           // Find equipment with matching ID
                available: true             // Equipment must also already be available
            },
            { $set: {available: false}},    // Set the equipments availability to false atomically
            {
                new: true,                  // Return object after update
                session                     // add this operation to the transaction operation
            }    
        );

        // If it failed to update the equipment then we throw an error with code 409
        if (!item) {
            const error = new Error("Equipment unavailable or not found");

            error.status = 409;
            throw error;
        }

        const created = await Reservation.create(
            [{
                equipment: equipmentId,                 // Add the foreign key for equipment associated with this reservation
                customerName: customerName.trim(),      // Trim and add the customer's name
                status: "Active"                        // Set the status of the reservation to active
            }], 
            {session}                                   // Add this operation to the transaction operation
        );

        newReservation = created[0];  // End the transaction by saving the new reservation 
        });

        res.status(201).json(newReservation);  // Return the new reservation if everything went good
    } catch (err) {
        if (err.status === 409 || error.code === 11000)
            return res.status(409).json({message: "Equipment is already reserved"});

        console.error(err);

        res.status(500).json({message: "Unable to create reservation"});
    }
});