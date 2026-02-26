const express = require("express");
const {
  bookAppointment,
  getPatientAppointments,
  getDoctorAppointments,
  updateAppointmentStatus,
  cancelAppointment,
  deleteAppointment,
  rescheduleAppointment,
  addAppointmentNotes, // ✅ ADD
  getAppointmentById,
  requestReschedule, // ✅ NEW
  approveReschedule, // ✅ NEW
  rejectReschedule, // ✅ NEW
  completeAppointment,
} = require("../controllers/appointmentController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Patient
router.post("/", protect, authorize("patient"), bookAppointment);
router.get("/patient", protect, authorize("patient"), getPatientAppointments);
router.put("/cancel/:id", protect, authorize("patient"), cancelAppointment);

// Doctor
router.get("/doctor", protect, authorize("doctor"), getDoctorAppointments);

// Get single appointment
router.get("/:id", protect, getAppointmentById);

router.put("/:id", protect, authorize("doctor"), updateAppointmentStatus);
router.put(
  "/reschedule/:id",
  protect,
  authorize("patient"),
  rescheduleAppointment,
);

router.put("/notes/:id", protect, authorize("doctor"), addAppointmentNotes);

// delete a cancelled appointment
router.delete(
  "/:id",
  protect,
  authorize("patient", "doctor"),
  deleteAppointment,
);

// Patient requests reschedule
router.post(
  "/:appointmentId/reschedule",
  protect,
  authorize("patient"),
  requestReschedule,
);

// Doctor approves reschedule
router.post(
  "/:appointmentId/reschedule/approve",
  protect,
  authorize("doctor"),
  approveReschedule,
);

// Doctor rejects reschedule
router.post(
  "/:appointmentId/reschedule/reject",
  protect,
  authorize("doctor"),
  rejectReschedule,
);

router.post("/:id/complete", protect, authorize("doctor"), completeAppointment);

module.exports = router;
