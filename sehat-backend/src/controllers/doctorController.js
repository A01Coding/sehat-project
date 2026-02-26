// import Doctor from "../models/Doctor.js";
const Doctor = require("../models/Doctor");
const User = require("../models/User");

// @route   POST /api/doctors/profile
// @desc    Create or update doctor profile
// @access  Doctor
exports.createOrUpdateProfile = async (req, res) => {
  try {
    const {
      specialization,
      experience,
      location,
      availableDays,
      availableTime,
    } = req.body;

    const userId = req.user._id;

    let doctor = await Doctor.findOne({ userId });

    if (doctor) {
      doctor.specialization = specialization;
      doctor.experience = experience;
      doctor.location = location;
      doctor.availableDays = availableDays;
      doctor.availableTime = availableTime;
      await doctor.save();

      return res.json({ message: "Profile updated", doctor });
    }

    doctor = await Doctor.create({
      userId,
      specialization,
      experience,
      location,
      availableDays,
      availableTime,
    });

    res.status(201).json({ message: "Profile created", doctor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/doctors
// @desc    Get all approved doctors
// @access  Patient
exports.getApprovedDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().populate({
      path: "userId",
      match: { isApproved: true, role: "doctor" },
      select: "name email",
    });

    const filtered = doctors.filter((d) => d.userId !== null);

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({
      userId: req.params.id,
    }).populate("userId", "name email role");

    if (!doctor || doctor.userId.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({
      _id: doctor.userId._id,
      name: doctor.userId.name,
      email: doctor.userId.email,
      specialization: doctor.specialization,
      experience: doctor.experience,
      location: doctor.location,
      availableDays: doctor.availableDays,
      availableTime: doctor.availableTime,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).select(
    "name email specialization role",
  );

  if (!user || user.role !== "doctor") {
    return res.status(404).json({ message: "Doctor not found" });
  }

  res.json(user);
};

exports.getDoctorMe = async (req, res) => {
  console.log("USER:", req.user);
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id }).populate(
      "userId",
      "name email role",
    );

    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    res.json({
      name: doctor.userId.name,
      email: doctor.userId.email,
      specialization: doctor.specialization,
      experience: doctor.experience,
      location: doctor.location,
      availableDays: doctor.availableDays,
      availableTime: doctor.availableTime,
      workingHours: doctor.workingHours,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/doctors/me
// @desc    Update logged-in doctor's profile
// @access  Doctor
exports.updateDoctorProfile = async (req, res) => {
  try {
    const {
      name,
      specialization,
      experience,
      location,
      availableDays,
      availableTime,
    } = req.body;

    const userId = req.user._id;

    // 🔹 Update doctor's extra profile
    let doctor = await Doctor.findOne({ userId });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor profile not found" });
    }

    doctor.specialization = specialization || doctor.specialization;
    doctor.experience = experience || doctor.experience;
    doctor.location = location || doctor.location;
    doctor.availableDays = availableDays || doctor.availableDays;
    doctor.availableTime = availableTime || doctor.availableTime;

    await doctor.save();

    // 🔹 Also update name in User collection (optional but good UX)
    if (name) {
      await User.findByIdAndUpdate(userId, { name });
    }

    res.json({ message: "Profile updated successfully", doctor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
