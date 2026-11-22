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