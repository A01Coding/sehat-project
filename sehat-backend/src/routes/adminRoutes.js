const express = require("express");
const {
  getPendingDoctors,
  approveDoctor,
  getAllUsers, // 👈 ADD
  getAdminStats,
  rejectDoctor, // 👈 ADD
} = require("../controllers/adminController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/doctors", protect, authorize("admin"), getPendingDoctors);
router.put("/approve/:id", protect, authorize("admin"), approveDoctor);
router.get("/users", protect, authorize("admin"), getAllUsers);
router.get("/stats", protect, authorize("admin"), getAdminStats);
router.put("/reject/:id", protect, authorize("admin"), rejectDoctor);

module.exports = router;
