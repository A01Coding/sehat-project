const express = require("express");
const {
  createOrUpdateProfile,
  getApprovedDoctors,
  getDoctorById,
  updateDoctorProfile,
  getDoctorMe,
} = require("../controllers/doctorController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Doctor creates/updates profile
router.post("/profile", protect, authorize("doctor"), createOrUpdateProfile);

// ✅ GET logged-in doctor's profile (MUST be before /:id)
router.get("/me", protect, authorize("doctor"), getDoctorMe);

// Update doctor profile
router.put("/me", protect, authorize("doctor"), updateDoctorProfile);

// Patient views approved doctors
router.get("/", getApprovedDoctors);

// GET single doctor by ID
router.get("/:id", getDoctorById);

module.exports = router;
