const Notification = require("../models/Notification");

const logNotification = async ({ user, type, status = "sent" }) => {
  try {
    await Notification.create({
      user,
      type,
      status,
    });
  } catch (error) {
    console.error("❌ Notification log failed:", error.message);
  }
};

module.exports = logNotification;
