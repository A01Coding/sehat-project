const express = require("express");
const { getChatMessages } = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:appointmentId", protect, getChatMessages);

module.exports = router;
