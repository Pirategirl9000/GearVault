import mongoose from "mongoose";

/**
 * The schema object that defines how Equipment documents should be created
 */
const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true,
      trim: true
    },

    available: {
      type: Boolean,
      default: true
    },

    dailyRate: {
      type: Number,
      required: true,
      min: 0
    },

    condition: {
      type: String,
      enum: [
        "Excellent",
        "Good",
        "Fair",
        "Needs Repair"
      ],
      default: "Good"
    },

    serialNumber: {
      type: String
    },

    purchasePrice: {
      type: Number,
      min: 0
    },

    location: {
      type: String,
      default: "Storage Room"
    },

    tags: {
      type: [String]
    },

    notes: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

/**
 * The constructor for Equipment documents
 */
const Equipment = mongoose.model(
  "Equipment",
  equipmentSchema
);

export default Equipment;
