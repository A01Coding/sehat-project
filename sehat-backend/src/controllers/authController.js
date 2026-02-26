const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// @route   POST /api/auth/register
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // const user = await User.create({
    //   name,
    //   email,
    //   password,
    //   role,
    // });

    const user = await User.create({
      name,
      email,
      password,
      role,

      // Doctor extra fields (temporarily stored in User)
      specialization: role === "doctor" ? req.body.specialization : undefined,
      experience: role === "doctor" ? req.body.experience : undefined,
      location: role === "doctor" ? req.body.location : undefined,
      availableDays: role === "doctor" ? req.body.availableDays : undefined,
      availableTime: role === "doctor" ? req.body.availableTime : undefined,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isApproved: user.isApproved,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   POST /api/auth/login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.role === "doctor" && !user.isApproved) {
      return res
        .status(403)
        .json({ message: "Doctor account not approved yet" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
