const Doctor = require("../models/Doctor");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const sendEmail = require("../utils/sendEmail");

exports.getPendingDoctors = async (req, res) => {
  try {
    const doctors = await User.find({
      role: "doctor",
      isApproved: false,
    }).select("-password");

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.approveDoctor = async (req, res) => {
  try {
    const doctorUser = await User.findById(req.params.id);

    if (!doctorUser || doctorUser.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctorUser.isApproved) {
      return res.status(400).json({ message: "Doctor already approved" });
    }

    // 🛑 Make sure required data exists
    if (
      !doctorUser.specialization ||
      !doctorUser.location ||
      !doctorUser.availableTime
    ) {
      return res.status(400).json({
        message: "Doctor profile incomplete. Ask doctor to re-register.",
      });
    }

    // 🛑 Prevent duplicate profile
    const existingDoctor = await Doctor.findOne({ userId: doctorUser._id });
    if (!existingDoctor) {
      await Doctor.create({
        userId: doctorUser._id,
        specialization: doctorUser.specialization,
        experience: doctorUser.experience,
        location: doctorUser.location,
        availableDays: doctorUser.availableDays,
        availableTime: doctorUser.availableTime,
      });
    }

    // // ✅ Create Doctor profile
    // await Doctor.create({
    //   userId: doctorUser._id,
    //   specialization: doctorUser.specialization,
    //   experience: doctorUser.experience,
    //   location: doctorUser.location,
    //   availableDays: doctorUser.availableDays,
    //   availableTime: doctorUser.availableTime,
    // });

    // ✅ Approve user
    doctorUser.isApproved = true;
    await doctorUser.save();

    res.json({ message: "Doctor approved & profile created" });
  } catch (error) {
    console.log("this is the error:");
    console.error("APPROVE DOCTOR ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select(
      "name email role specialization isApproved",
    );

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDoctors = await User.countDocuments({ role: "doctor" });
    const totalPatients = await User.countDocuments({ role: "patient" });
    const totalAppointments = await Appointment.countDocuments();

    res.json({
      totalUsers,
      totalDoctors,
      totalPatients,
      totalAppointments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
exports.rejectDoctor = async (req, res) => {
  try {
    const { reason } = req.body;

    const doctorUser = await User.findById(req.params.id);

    if (!doctorUser || doctorUser.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctorUser.isApproved) {
      return res.status(400).json({
        message: "Approved doctors cannot be rejected",
      });
    }

    doctorUser.isApproved = false;
    doctorUser.rejectionReason = reason || "";

    await doctorUser.save();

    // 📧 Send email (simple version)
    console.log("SEND EMAIL TO:", doctorUser.email);
    console.log("REASON:", reason || "No reason provided");

    res.json({ message: "Doctor rejected successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

*/

exports.rejectDoctor = async (req, res) => {
  try {
    const { reason } = req.body;

    const doctorUser = await User.findById(req.params.id);

    if (!doctorUser || doctorUser.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    if (doctorUser.isApproved) {
      return res.status(400).json({
        message: "Approved doctors cannot be rejected",
      });
    }

    // 🧹 Delete doctor profile if exists
    await Doctor.findOneAndDelete({ userId: doctorUser._id });

    // 📧 Send rejection email BEFORE deleting user
    const emailText = `
Hello ${doctorUser.name},

We regret to inform you that your doctor registration request has been rejected.

${reason ? `Reason(s): ${reason}` : ""}

You may reapply in the future with updated information.

Best regards,
Sehat Admin Team
`;

    await sendEmail({
      to: doctorUser.email,
      subject: "Doctor Application Rejected",
      text: emailText,
    });

    // ❌ Delete user completely
    await doctorUser.deleteOne();

    res.json({ message: "Doctor rejected and removed successfully" });
  } catch (error) {
    console.error("REJECT DOCTOR ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

/*
const User = require("../models/User");

// @route   GET /api/admin/doctors
// @desc    Get all unapproved doctors
// @access  Admin
exports.getPendingDoctors = async (req, res) => {
  try {
    const doctors = await User.find({
      role: "doctor",
      isApproved: false,
    }).select("-password");

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/admin/approve/:id
// @desc    Approve doctor
// @access  Admin
exports.approveDoctor = async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);

    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    doctor.isApproved = true;

     // ✅ Allow specialization update on approval
    if (req.body.specialization !== undefined) {
      doctor.specialization = req.body.specialization;
    }

    await doctor.save();

    res.json({ message: "Doctor approved successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
*/
