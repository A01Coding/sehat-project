const express = require("express");
const {
  createMedicalNote,
  updateMedicalNote,
  getNotesByAppointment,
} = require("../controllers/medicalNoteController");
const MedicalNote = require("../models/MedicalNote"); // 👈 ADD THIS

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Create note (doctor only)
router.post("/", protect, authorize("doctor"), createMedicalNote);

// Update note (doctor only)
router.put("/:noteId", protect, authorize("doctor"), updateMedicalNote);

// Get notes by appointment (doctor or patient)
router.get("/appointment/:appointmentId", protect, getNotesByAppointment);

router.delete("/:id", protect, authorize("doctor"), async (req, res) => {
  const note = await MedicalNote.findById(req.params.id);

  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }

  // only doctor who created it can delete
  if (note.doctor.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not authorized" });
  }

  note.isDeleted = true;
  note.deletedAt = new Date();

  await note.save();

  res.json({ message: "Consultation deleted" });
});

module.exports = router;
