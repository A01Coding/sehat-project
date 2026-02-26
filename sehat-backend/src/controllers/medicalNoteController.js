const MedicalNote = require("../models/MedicalNote");
const Appointment = require("../models/Appointment");

/**
 * Create medical note (doctor only)
 */
exports.createMedicalNote = async (req, res) => {
  try {
    const {
      appointmentId,
      diagnosis,
      symptoms,
      prescription,
      additionalNotes,
    } = req.body;

    const doctorId = req.user.id;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // ✅ FIXED FIELD NAME
    if (appointment.doctorId.toString() !== doctorId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const note = await MedicalNote.create({
      appointment: appointmentId,
      doctor: doctorId,
      patient: appointment.patientId, // ✅ FIXED
      diagnosis,
      symptoms,
      prescription,
      additionalNotes,
    });

    res.status(201).json(note);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Update medical note (doctor only)
 */
exports.updateMedicalNote = async (req, res) => {
  try {
    const { noteId } = req.params;
    const doctorId = req.user.id;

    const note = await MedicalNote.findById(noteId);
    if (!note)
      return res.status(404).json({ message: "Medical note not found" });

    if (note.doctor.toString() !== doctorId)
      return res.status(403).json({ message: "Not authorized" });

    const appointment = await Appointment.findById(note.appointment);
    if (appointment.status !== "accepted")
      return res
        .status(400)
        .json({ message: "Cannot edit notes after completion" });

    Object.assign(note, req.body);
    await note.save();

    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get medical notes by appointment
 * Doctor sees their notes
 * Patient sees their notes
 */
exports.getNotesByAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const query =
      userRole === "doctor"
        ? { appointment: appointmentId, doctor: userId }
        : { appointment: appointmentId, patient: userId };

    const notes = await MedicalNote.find(query)
      .populate("doctor", "name")
      .populate("patient", "name")
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
