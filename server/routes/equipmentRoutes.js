import express from 'express';
import mongoose from 'mongoose';
import Equipment from '../models/equipment.js';

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const {
      category,
      available,
      maxRate,
      minRate
    } = req.query;
    const filter = {};

    // Filter by category
    if (category) {
      filter.category = category;
    }
    // Filter by availability
    if (available !== undefined) {
      if (!["true", "false"].includes(available)) {
        return res.status(400).json({
          message: "available must be true or false"
        });
      }
      filter.available = available === "true";
    }

    // Filter by maximum daily rate
    if (maxRate !== undefined) {
      const max = Number(maxRate);
      if (
        maxRate.trim() === "" ||
        !Number.isFinite(max) ||
        max < 0
      ) {
        return res.status(400).json({
          message: "Invalid maximum daily rate"
        });
      }
      filter.dailyRate = {
        ...filter.dailyRate,
        $lte: max
      };
    }

    // Filter by minimum daily rate
    if (minRate !== undefined) {
      const min = Number(minRate);
      if (
        minRate.trim() === "" ||
        !Number.isFinite(min) ||
        min < 0
      ) {
        return res.status(400).json({
          message: "Invalid minimum daily rate"
        });
      }
      filter.dailyRate = {
        ...filter.dailyRate,
        $gte: min
      };
    }

    const equipment = await Equipment.find(filter)
      .sort({ dailyRate: 1 });
    res.json(equipment);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Unable to retrieve equipment"
    });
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