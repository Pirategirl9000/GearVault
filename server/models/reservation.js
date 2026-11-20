//server/models/reservation.js

import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Equipment",
      required: true
    },

    customerName: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["Active", "Returned"],
      default: "Active"
    },

    reservedAt: {
      type: Date,
      default: Date.now
    },

    returnedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);
// Prevent two active reservations for one item.
reservationSchema.index(
  { equipment: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "Active"
    }
  }
);
const Reservation = mongoose.model(
  "Reservation",
  reservationSchema
);

export default Reservation;
