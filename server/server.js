import express from "express";
//import mongoose from "mongoose";
//import dotenv from "dotenv";
import cors from "cors";
import "dotenv/config"
//import Equipment from './models/equipment.js';
import { connectDB } from "./config/db.js";
import Equipment from "./models/equipment.js";

//dotenv.config()

const app = express();
//add for equipment
app.use(cors())
const PORT = process.env.PORT || 3001;
app.use(express.json());

app.get("/api/test", (req, res) => {
  res.json({
    message: "Gearvault API is running"
  });
});
/*
app.get("/", (req, res) => {
  res.send("GearVault API is running");
});
*/

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `GearVault API running on port ${PORT}`
    );
  });
}

startServer();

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

/*

app.get("/api/equipment", async (req, res) => {
  try {
    const equipment = await Equipment.find();
    res.json(equipment);
  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve equipment"
    });
  }
});

app.post("/api/equipment", async (req, res) => {
  try {
    const equipment = await Equipment.create(req.body);
    res.status(201).json(equipment);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }
    res.status(500).json({
      message: "Unable to create equipment"
    });
  }
});

/*
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB!");
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      console.log(`GearVault API running on port ${port}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}
startServer();
*/
/*
// TODO : Add GET /api/equipment
app.get("/api/equipment", (req, res) => {
  res.json(equipment);
});
// TODO : Add GET /api/equipment/available (before /:id)
app.get("/api/equipment/available", (req, res) => {
  const availableEquipment = equipment.filter(
    (item) => item.available === true,
  );
  res.json(availableEquipment);
});
// TODO : Add GET /api/equipment/:id
app.get("/api/equipment/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = equipment.find((item) => item.id === id);
  if (!item) {
    return res.status(404).json({
      error: "Equipment not found",
    });
  }
  res.json(item);
});
// TODO : Add query filtering, GET /api/summary and POST /api/equipment
app.get("/api/summary", (req, res) => {
  const total = equipment.length;
  const available = equipment.filter((item) => item.available === true).length;
  const unavailable = total - available;
  res.json({
    totalEquipment: total,
    availableEquipment: available,
    unavailableEquipment: unavailable,
  });
});

app.post("/api/equipment", (req, res) => {
  const { name, category, condition } = req.body;

  // Validate required fields
  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof category !== "string" ||
    !category.trim()
  ) {
    return res.status(400).json({
      error: "Equipment name and category are required",
    });
  }

  // Generate a unique ID for this in-memory dataset
  const newId =
    equipment.length > 0
      ? Math.max(...equipment.map((item) => item.id)) + 1
      : 1;

  const newEquipment = {
    id: newId,
    name: name.trim(),
    category: category.trim(),
    condition:
      typeof condition === "string" && condition.trim()
        ? condition.trim()
        : "Good",
    available: true,
  };

  equipment.push(newEquipment);

  res.status(201).json(newEquipment);
});

app.post("/api/test", (req, res) => {
  console.log("POST TEST ROUTE REACHED");

  res.status(200).json({
    message: "POST is working!"
  });
});
*/
app.listen(PORT, () => {
  console.log(`GearVault API running on port ${PORT}`);
});

