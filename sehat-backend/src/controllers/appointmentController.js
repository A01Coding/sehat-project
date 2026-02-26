const Appointment = require("../models/Appointment");
const sendEmail = require("../utils/sendEmail");
const logNotification = require("../utils/logNotification");

const {
  appointmentBookedEmail,
  appointmentAcceptedEmail,
  appointmentRejectedEmail,
} = require("../utils/emailTemplates");

// @route   POST /api/appointments
// @desc    Patient books appointment
// @access  Patient
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time } = req.body;

    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId,
      date,
      time,
    });

    // 🔔 SEND EMAIL (patient)
    try {
      const patient = req.user; // already authenticated
      const doctor = await appointment.populate("doctorId", "name email");

      await sendEmail({
        to: patient.email,
        ...appointmentBookedEmail({
          patientName: patient.name,
          doctorName: doctor.doctorId.name,
          date: appointment.date,
        }),
      });

      await logNotification({
        user: patient._id,
        type: "appointment_booked",
      });
    } catch (emailError) {
      console.error("Booking email failed:", emailError.message);
    }

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
    await logNotification({
      user: patient._id,
      type: "appointment_booked",
      status: "failed",
    });
  }
};

// @route   GET /api/appointments/patient
// @desc    Patient views own appointments
// @access  Patient
exports.getPatientAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user._id,
    }).populate("doctorId", "name email");

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/appointments/doctor
// @desc    Doctor views own appointments
// @access  Doctor
exports.getDoctorAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      doctorId: req.user._id,
    }).populate("patientId", "name email");

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/appointments/:id
// @desc    Doctor updates appointment status
// @access  Doctor
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findById(req.params.id)
      .populate("patientId", "name email")
      .populate("doctorId", "name email");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // 🔒 Only assigned doctor
    if (appointment.doctorId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    appointment.status = status;
    await appointment.save();

    // 🔔 SEND EMAIL BASED ON STATUS
    try {
      if (status === "accepted") {
        await sendEmail({
          to: appointment.patientId.email,
          ...appointmentAcceptedEmail({
            patientName: appointment.patientId.name,
            doctorName: appointment.doctorId.name,
            date: appointment.date,
          }),
        });
        await logNotification({
          user: appointment.patientId._id,
          type: "appointment_accepted",
        });
      }

      if (status === "rejected") {
        await sendEmail({
          to: appointment.patientId.email,
          ...appointmentRejectedEmail({
            patientName: appointment.patientId.name,
            doctorName: appointment.doctorId.name,
          }),
        });
        await logNotification({
          user: appointment.patientId._id,
          type: "appointment_rejected",
        });
      }
    } catch (emailError) {
      console.error("Status email failed:", emailError.message);
      await logNotification({
        user: appointment.patientId._id,
        type:
          status === "accepted"
            ? "appointment_accepted"
            : "appointment_rejected",
        status: "failed",
      });
    }

    res.json({
      message: "Appointment status updated",
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// cancel appointments

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Only patient who booked can cancel
    // if (appointment.patient.toString() !== req.user.id) {
    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Prevent cancelling completed decisions
    if (appointment.status !== "pending") {
      return res
        .status(400)
        .json({ message: "Cannot cancel this appointment" });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.json({ message: "Appointment cancelled", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.rescheduleAppointment = async (req, res) => {
  try {
    const { date, time } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Only owner patient can reschedule
    // if (appointment.patient.toString() !== req.user.id) {
    if (appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Do not allow reschedule if cancelled
    if (appointment.status === "cancelled") {
      return res
        .status(400)
        .json({ message: "Cannot reschedule cancelled appointment" });
    }

    appointment.date = date;
    if (time) appointment.time = time;

    // Reset status
    appointment.status = "pending";

    await appointment.save();

    res.json({
      message: "Appointment rescheduled",
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// delete a cancelled appointment
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status !== "cancelled") {
      return res
        .status(400)
        .json({ message: "Only cancelled appointments can be deleted" });
    }

    // Patient can delete their own
    if (
      req.user.role === "patient" &&
      // appointment.patientId.toString() !== req.user.id
      appointment.patientId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Doctor can delete their own
    if (
      req.user.role === "doctor" &&
      // appointment.doctorId.toString() !== req.user.id
      appointment.doctorId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await appointment.deleteOne();

    res.json({ message: "Appointment deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/appointments/notes/:id
// @desc    Doctor adds notes to appointment
// @access  Doctor
exports.addAppointmentNotes = async (req, res) => {
  try {
    const { notes } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Only assigned doctor can add notes
    if (appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Only after approval
    // if (appointment.status !== "approved") {
    if (appointment.status !== "accepted") {
      return res.status(400).json({ message: "Appointment not approved yet" });
    }

    appointment.notes = notes;
    await appointment.save();

    res.json({
      message: "Notes saved",
      appointment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/appointments/:id
// @desc    Get single appointment details
// @access  Patient / Doctor (owner only)
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("doctorId", "name email")
      .populate("patientId", "name email");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    const userId = req.user._id.toString();

    const isDoctor =
      req.user.role === "doctor" &&
      appointment.doctorId._id.toString() === userId;

    const isPatient =
      req.user.role === "patient" &&
      appointment.patientId._id.toString() === userId;

    if (!isDoctor && !isPatient) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.requestReschedule = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { requestedDate, requestedTime } = req.body;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    if (appointment.patientId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    if (
      appointment.status === "cancelled" ||
      appointment.status === "completed"
    )
      return res
        .status(400)
        .json({ message: "Cannot reschedule this appointment" });

    appointment.rescheduleRequest = {
      requestedDate,
      requestedTime,
      requestedAt: new Date(),
    };

    appointment.status = "rescheduled";

    await appointment.save();

    res.json({ message: "Reschedule request sent" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.approveReschedule = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    if (appointment.doctorId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    if (!appointment.rescheduleRequest)
      return res.status(400).json({ message: "No reschedule request found" });

    const { requestedDate, requestedTime } = appointment.rescheduleRequest;

    appointment.date = requestedDate;
    appointment.time = requestedTime;
    appointment.rescheduleRequest = undefined;
    // appointment.status = "approved";
    appointment.status = "accepted";

    await appointment.save();

    res.json({ message: "Reschedule approved", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.rejectReschedule = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    if (appointment.doctorId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    appointment.rescheduleRequest = undefined;
    // appointment.status = "approved";
    // appointment.status = "accepted";

    await appointment.save();

    res.json({ message: "Reschedule rejected", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   POST /api/appointments/:id/complete
// @desc    Doctor marks appointment as completed
// @access  Doctor only
exports.completeAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });

    // Only the assigned doctor can complete
    if (appointment.doctorId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    // Can only complete an active consultation
    // if (appointment.status !== "approved")
    if (appointment.status !== "accepted")
      return res
        .status(400)
        .json({ message: "Only approved appointments can be completed" });

    appointment.status = "completed";
    appointment.completedAt = new Date();

    await appointment.save();

    res.json({ message: "Appointment marked as completed", appointment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
