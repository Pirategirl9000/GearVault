//1 STARTING POINT: build the routes during class.
import express from 'express';
import {equipment} from './data/equipment.js';

/**
 * The express app object
 */
const app = express();

/**
 * The port for the server to run on 
 */
const PORT = 3001;

/**
 * Parses requests with JSON payloads for future requests
 * @mountpoint *
 * @method ANY
 */
app.use(express.json());

/**
 * Returns an unformatted request indicating the server is running
 * @mountpoint /
 * @method GET
 */
app.get('/', (req, res) => {
  res.send('GearVault API is running');
});

/**
 * Returns all equipment products 
 * @mountpoint /api/equipment
 * @method GET
 */
app.get('/api/equipment', (req, res) => {
  res.json(equipment);
})

/**
 * Returns all available equipment products
 * @mountpoint /api/equipment/available
 * @method GET
 */
app.get('/api/equipment/available', (req, res) => {
  res.json(equipment.filter(val => val.available));
})

/**
 * Returns the equipment product with the correspoding id
 * @mountpoint /api/equipment/:id
 * @method GET
 * @param req.params.id The id for the product to fetch
 */
app.get('/api/equipment/:id', (req, res) => {
  const result = equipment.find(val => val.id === Number(req.params.id));

  if (!result) res.status(404).json("Equipment not Found");

  res.json(result);
})

/**
 * Responds with a summary of the equipment in the database
 * @mountpoint /api/summary
 * @method GET
 */
app.get('/api/summary', (req, res) => {
  const totalEquipment = equipment.length;
  const totalAvailable = equipment.filter(val => val.available).length;
  const totalUnavailable = totalEquipment - totalAvailable;

  res.json({
    totalEquipment: totalEquipment,
    availableEquipment: totalAvailable,
    unavailableEquipment: totalUnavailable
  });
})

/**
 * Adds the new equipment product based on the request sent
 * @mountpoint /api/equipment
 * @method POST
 * @param {String} body.name The name for the new product
 * @param {String} body.category The category for this product
 * @param {String} body.condition The condition of the product, optional - will default to 'Good'
 */
app.post("/api/equipment", (req, res) => {
  const { name, category, condition } = req.body;

  // Validate required fields
  if (
    typeof name !== "string" || !name.trim() ||
    typeof category !== "string" || !category.trim()
  ) {
    return res.status(400).json({
      error: "Equipment name and category are required"
    });
  }

  // If we have equipment we set the id to one higher then the highest otherwise we just use 1 for the ID
  const newId = equipment.length > 0 ? Math.max(...equipment.map(item => item.id)) + 1: 1;

  // Create our new piece of equipment to add
  const newEquipment = {
    id: newId,
    name: name.trim(),
    category: category.trim(),
    condition: (typeof condition === "string" && condition.trim()) ? condition.trim() : "Good",
    available: true
  };

  equipment.push(newEquipment);

  res.status(201).json(newEquipment);
});

app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
