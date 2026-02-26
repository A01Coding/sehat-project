const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  type: {
    type: String,
    enum: [
      "appointment_booked",
      "appointment_accepted",
      "appointment_rejected",
      "appointment_reminder",
    ],
    required: true,
  },
  channel: {
    type: String,
    default: "email",
  },
  status: {
    type: String,
    enum: ["sent", "failed"],
    default: "sent",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Notification", notificationSchema);
