import express from 'express';
import mongoose from 'mongoose';
import Equipment from '../models/equipment.js';

// Pull in the custom JSDoc types
/**@import * as types from '../../typedefs.js*/


/**
 * The express router object that handles equipment routes
 * @type {express.Router}
 */
const router = express.Router();

/**
 * Responds to GET requests with all the equipment
 * @type {types.GETRoute}
 * @mountpoint /
 * @param {types.QueryParam<String>} [category] The category to filter by
 * @param {types.QueryParam<Boolean>} [available] The equipment availability to filter by
 * @param {types.QueryParam<Number>} [maxRate] The maximum rental rate to filter by
 * @param {types.QueryParam<Number>} [minRate] The minimum rental rate to filter by
 * @throws {types.Message} 400 | 500
 * @returns {types.Equipment[]} a JSON array with all the equipment
 */
router.get("/", async (req, res) => {
  try {
    const { category, available, maxRate, minRate } = req.query;

    /** Stores all the filters as they are extracted and validated from the request query @type {Object} */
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

    /** The equipment requested determined by the filters and existing pieces of equipment @type {types.Equipment} */
    const equipment = await Equipment.find(filter).sort({ dailyRate: 1 });

    // Return the results to the client
    res.json(equipment);
  } catch (error) {
    console.error(error);
    res.status(500).json({message: "Unable to retrieve equipment"});
  }
});

/**
 * Returns the equipment with a specific ID
 * @type {types.GETRoute}
 * @mountpoint /:id
 * @param {types.URLParam<String>} id The ID of the equipment to fetch
 * @throws {types.Message} 400 | 404 | 500
 * @returns {types.Equipment} The equipment with a corresponding ID if it exists
 */
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) 
      return res.status(400).json({message: "Invalid equipment ID"});

    const item = await Equipment.findById(req.params.id);

    if (!item) 
      return res.status(404).json({message: "Equipment not found"});

    // Item was found so send it over
    res.json(item);
  } catch (error) {
    res.status(500).json({message: "Unable to retrive equipment"});
  }
});

/**
 * Tries to create a new product using the given information
 * @type {types.POSTRoute}
 * @mountpoint /
 * @param {types.EquipmentBody} jsonbody The JSON body containing info for creating a piece of equipment
 * @throws {types.Message} 400 | 500
 * @return {types.Equipment} The equipment that was created if it was created
 */
router.post("/", async (req, res) => {
  try {
    const {name, category, dailyRate, condition, notes} = req.body;

    const item = await Equipment.create(
      {
        name,
        category,
        dailyRate,
        condition,
        notes,
        available: true
      }
    );

    res.status(201).json(item);
  } catch (error) {
    if (error.name === "ValidationError")
      return res.status(400).json({message: error.message});

    res.status(500).json({message: "Unable to create equipment"});
  }
});

/**
 * Updates a piece of equipment with the corresponding id
 * @type {types.PUTRoute}
 * @mountpoint /:id
 * @param {types.URLParam} id The id of the equipment to modify
 * @param {types.EquipmentBody} jsonbody The JSON body with info for updating the equipment
 * @throws {types.Message} 400 | 500
 * @return {types.Equipment} The equipment in it's updated state if it was updated
 */
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({message: "Invalid equipment ID"});
    }

    const item = await Equipment.findByIdAndUpdate(req.params.id, 
      {$set:                    // Set this atomically
        {
          name: req.body.name,
          category: req.body.category,
          dailyRate: req.body.dailyRate,
          condition: req.body.condition,
          notes: req.body.notes
        }
      },
      {
        new: true,              // Return the object after it was updated instead of before
        runValidators: true     // Check that the data is valid too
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

// XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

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

// XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

/**
 * Deletes the equipment with corresponding id
 * @type {types.DELRoute}
 * @mountpoint /:id
 * @param {types.URLParam<String>} id The id for the equipment to delete 
 * @throws {types.Message} 400 | 404 | 500
 * @returns {types.Message} A message telling the user the equipment was deleted successfully
 */
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({message: "Invalid equipment ID"});
    
    const item = await Equipment.findByIdAndDelete(req.params.id);

    if (!item) 
      return res.status(404).json({message: "Equipment not found"});

    res.json({message: "Equipment deleted successfully"});
  } catch (error) {
    res.status(500).json({message: "Unable to delete equipment"});
  }
});

export default router;