import express from "express";
import cors from "cors";
import "dotenv/config"

import { connectDB } from "./config/db.js";

import equipmentRoutes from "./routes/equipmentRoutes.js";
import reservationRoutes from "./routes/reservationRoutes.js";

/**@import * as types from '../typedefs.js*/

/**
 * The express app router
 */
const app = express();


// Allow frontend to access via Cross Origin Resource Sharing
app.use(cors({
  origin: "http://localhost:5173"
}))

const PORT = process.env.PORT || 3001;

// Parse the JSON requests
app.use(express.json());

/**
 * Test route to check that the server is up
 * @type {types.GETRoute}
 * @mountpoint /api/test
 * @returns {types.Message} A message informing the user that the API is running
 */
app.get("/api/test", (req, res) => {
  res.json({message: "Gearvault API is running"});
});

/**
 * Connects to the database and starts the backend server
 */
async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `GearVault API running on port ${PORT}`
    );
  });
}

/**
 * Set up the routes for equipment requests
 * @type {express.Router}
 * @mountpoint /api/equipment
 */
app.use("/api/equipment", equipmentRoutes);

/**
 * Set up the routes for reservation requests
 * @type {express.Router}
 * @mountpoint /api/reservations
 */
app.use("/api/reservations", reservationRoutes);

// Start up the server
startServer();