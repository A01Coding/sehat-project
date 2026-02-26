const Message = require("../models/Message");
const Appointment = require("../models/Appointment");

const getChatMessages = async (req, res) => {
  try {
    const appointmentId = req.params.appointmentId;

    const appointment = await Appointment.findById(appointmentId);

    // if (!appointment || appointment.status !== "approved") {
    if (
      !appointment ||
      !["accepted", "completed"].includes(appointment.status)
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    const doctorId = appointment.doctorId;
    const patientId = appointment.patientId;

    if (!doctorId || !patientId) {
      return res.status(500).json({ message: "Invalid appointment data" });
    }

    const userId = req.user._id.toString();

    const isDoctor =
      doctorId.toString() === userId && req.user.role === "doctor";

    const isPatient =
      patientId.toString() === userId && req.user.role === "patient";

    if (!isDoctor && !isPatient) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const messages = await Message.find({ appointment: appointmentId })
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load messages" });
  }
};

module.exports = { getChatMessages };
