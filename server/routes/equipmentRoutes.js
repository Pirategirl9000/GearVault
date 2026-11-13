import express from 'express';
import mongoose from 'mongoose';
import Equipment from '../models/equipment.js';

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const equipment = await Equipment.find();

    res.json(equipment);
  } catch (error) {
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