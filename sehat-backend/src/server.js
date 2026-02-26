const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();
const { startReminderJob } = require("./utils/reminderJob");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const chatRoutes = require("./routes/chatRoutes");
const medicalNoteRoutes = require("./routes/medicalNoteRoutes");

const { socketAuth, setupSocketHandlers } = require("./socket");

const app = express();
connectDB();
startReminderJob();

app.use(cors());
app.use(express.json());

app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/medical-notes", medicalNoteRoutes);

app.get("/", (req, res) => {
  res.send("Sehat API is running");
});

// 🔥 CREATE HTTP SERVER
const server = http.createServer(app);

// 🔥 SOCKET.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true,
  },
});

// 🔐 APPLY SOCKET AUTH (ONCE)
io.use(socketAuth);

// 🔌 REGISTER SOCKET HANDLERS (ONCE)
setupSocketHandlers(io);

// temporary testing middleware
const { protect, authorize } = require("./middleware/authMiddleware");

app.get("/api/test/patient", protect, authorize("patient"), (req, res) => {
  res.json({ message: "Patient access granted" });
});

app.get("/api/test/admin", protect, authorize("admin"), (req, res) => {
  res.json({ message: "Admin access granted" });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running with Socket.IO on port ${PORT}`);
});
