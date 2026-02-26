const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "pending", // patient booked, waiting for doctor
        // "approved", // doctor approved
        "accepted", // doctor approved
        "rejected", // doctor rejected
        "rescheduled", // new time proposed
        "completed", // consultation finished
        "cancelled", // cancelled by patient or doctor
      ],
      default: "pending",
    },

    completedAt: {
      type: Date,
    },

    rescheduleRequest: {
      requestedDate: {
        type: Date,
      },
      requestedTime: {
        type: String,
      },
      requestedAt: {
        type: Date,
      },
    },

    // ✅ ADD THIS
    notes: {
      type: String,
      default: "",
    },

    reminderSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Appointment", appointmentSchema);
