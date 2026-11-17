import express from 'express';
import mongoose from 'mongoose';
import Equipment from '../models/equipment.js';

/**
 * An express route
 * @typedef Route
 * @prop {String} path The path the route is bound to
 * @prop {Function} callback The callback function to execute when a request is sent to this path
 */

/**
 * An express GET {@link Route} 
 * @typedef {Route} GETRoute
 * @see Route
 */

/**
 * An express POST {@link Route}
 * @typedef {Route} POSTRoute
 * @see Route
 */

/**
 * An express PUT {@link Route}
 * @typedef {Route} PUTRoute
 * @see Route
 */

/**
 * An express DELETE {@link Route}
 * @typedef {Route} DELRoute
 * @see Route
 */

/**
 * The condition of a piece of equipment
 * @typedef {"Excellent" | "Good" | "Fair" | "Needs Repair"} Condition
 * @enum {String}
 */

/**
 * A object representation of a piece of equipment
 * @typedef {Object} Equipment
 * @prop {String} name The name of the equipment
 * @prop {String} category The category this equipment belongs to
 * @prop {Boolean} available Whether this piece of equipment is currently available
 * @prop {Number} dailyRate The daily price rate of renting this piece of equipment
 * @prop {Condition} condition The condition of the equipment
 * @prop {String} serialNumber The serial number of the equipment
 * @prop {Number} purchasePrice The price for buying the equipment
 * @prop {String} location The location where the equipment is located
 * @prop {String[]} tags The tags for this product
 * @prop {String} notes Notes about this piece of equipment
 */

/**
 * The express router object that handles equipment routes
 * @type {express.Router}
 */
const router = express.Router();

/**
 * Handles requests to the API and responds with all the equipment in the database
 * @type {GETRoute}
 * @mountpoint /
 * @returns {Equipment[]} a JSON array with all the equipment
 */
router.get("/", async (req, res) => {
  try {
    const { category, available, maxRate, minRate } = req.query;

    /** Stores all the filters as they are extracted and validated from the request query */
    const filter = {};

    // Filter by category
    if (category) filter.category = category;

    // Filter by availability
    if (available !== undefined) {
      if (!["true", "false"].includes(available)) 
        return res.status(400).json({message: "available must be true or false"});

      filter.available = available === "true";
    }

    // Filter by maximum daily rate
    if (maxRate !== undefined) {
      const max = Number(maxRate);

      if (maxRate.trim() === "" || !Number.isFinite(max) || max < 0)
        return res.status(400).json({message: "Invalid maximum daily rate"});
      
      filter.dailyRate = {...filter.dailyRate, $lte: max};  // Take old daily rate filter stuff and add a $lte tag to ensure we are less than or equal to the specified value
    }

    // Filter by minimum daily rate
    if (minRate !== undefined) {
      const min = Number(minRate);

      if (minRate.trim() === "" || !Number.isFinite(min) || min < 0) 
        return res.status(400).json({message: "Invalid minimum daily rate"});
      
      filter.dailyRate = {...filter.dailyRate, $gte: min};
    }

    /** The equipment requested determined by the filters and existing pieces of equipment @type {Equipment} */
    const equipment = await Equipment.find(filter).sort({ dailyRate: 1 });

    // Return the results to the client
    res.json(equipment);
  } catch (error) {
    console.error(error);
    res.status(500).json({message: "Unable to retrieve equipment"});
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({message: "Invalid equipment ID"});
    }

    const item = await Equipment.findById(req.params.id);

    if (!item) {
      return res.status(404).json({message: "Equipment not found"});
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({message: "Unable to retrive equipment"});
  }
});

router.post("/", async (req, res) => {
  try {
    const item = await Equipment.create(req.body);

    res.status(201).json(item);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({message: error.message});
    }

    res.status(500).json({message: "Unable to create equipment"});
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({message: "Invalid equipment ID"});
    }

    const item = await Equipment.findByIdAndUpdate(req.params.id, 
      {$set: req.body},
      {
        new: true,
        runValidators: true
      }
    );

    if (!item) {
      return res.status(400).json({message: "Equipment not found"});
    }

    res.json(item);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CaseError") {
      return res.status(400).json({message: error.message});
    }

    res.status(500).json({message: "Unable to update equipment"});
  }
});

// DELETE ALL EQUIPMENT - DATA CLEAN-UP ONLY
router.delete("/delete-all", async (req, res) => {
  try {
    const result = await Equipment.deleteMany({});
    res.json({message: "All equipment deleted successfully", deletedCount: result.deletedCount})
  } catch (error) {
    console.error("Delete all erro: ", error);
    res.status(500).json({message: "Unable to delete equipment"});
  }
})

router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({message: "Invalid equipment ID"});
    }

    const item = await Equipment.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({message: "Equipment not found"});
    }

    res.json({message: "Equipment deleted successfully"});
  } catch (error) {
    res.status(500).json({message: "Unable to delete equipment"});
  }
});

export default router;