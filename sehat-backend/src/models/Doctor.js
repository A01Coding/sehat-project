const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    specialization: {
      type: String,
      required: true,
    },

    experience: {
      type: Number, // years
      default: 0,
    },

    location: {
      type: String,
      required: true,
    },

    availableDays: {
      type: [String], // ["Mon", "Wed", "Fri"]
      default: [],
    },

    availableTime: {
      type: String, // "9:00 AM - 2:00 PM"
      required: true,
    },

    // ✅ NEW
    workingHours: {
      start: { type: String, default: "09:00 AM" },
      end: { type: String, default: "05:00 PM" },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Doctor", doctorSchema);
