const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Message = require("../models/Message");
const CallSession = require("../models/CallSession");

const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) return next(new Error("Authentication token missing"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) return next(new Error("User not found"));

    socket.user = user;
    next();
  } catch (err) {
    next(new Error("Invalid or expired token"));
  }
};

const setupSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    if (!socket.user || !socket.user._id) {
      socket.disconnect();
      return;
    }

    console.log("Socket connected:", socket.user._id.toString());

    // 🟢 JOIN APPOINTMENT ROOM
    socket.on("join_appointment", async ({ appointmentId }) => {
      try {
        const appointment = await Appointment.findById(appointmentId);
        // if (!appointment || appointment.status !== "accepted") {
        if (
          !appointment ||
          !["accepted", "completed"].includes(appointment.status)
        ) {
          return socket.emit("error", "Invalid appointment");
        }

        const doctorId = appointment.doctorId || appointment.doctor;
        const patientId = appointment.patientId || appointment.patient;
        const userId = socket.user._id.toString();

        const isDoctor =
          doctorId.toString() === userId && socket.user.role === "doctor";
        const isPatient =
          patientId.toString() === userId && socket.user.role === "patient";

        if (!isDoctor && !isPatient) {
          return socket.emit("error", "Not authorized");
        }

        const room = `appointment_${appointmentId}`;
        socket.join(room);
        socket.emit("joined_room", room);

        console.log(`User ${userId} joined ${room}`);
      } catch (err) {
        console.error("JOIN ERROR:", err);
        socket.emit("error", "Failed to join room");
      }
    });

    // =========================
    // 📞 CALL SIGNALING EVENTS
    // =========================

    socket.on("call_user", ({ appointmentId, callType }) => {
      const room = `appointment_${appointmentId}`;
      socket.to(room).emit("incoming_call", {
        from: socket.user._id,
        role: socket.user.role,
        callType,
      });
    });

    socket.on("accept_call", async ({ appointmentId }) => {
      const session = await CallSession.create({
        appointment: appointmentId,
        startedAt: new Date(),
        initiatedBy: socket.user._id, // ✅ add back
      });

      socket.callSessionId = session._id;

      const room = `appointment_${appointmentId}`;
      io.to(room).emit("call_accepted");
    });

    socket.on("reject_call", ({ appointmentId }) => {
      const room = `appointment_${appointmentId}`;
      io.to(room).emit("call_rejected");
    });

    socket.on("end_call", async ({ appointmentId }) => {
      try {
        const room = `appointment_${appointmentId}`;

        let session = null;

        // ✅ Try to end session if this socket owns it
        if (socket.callSessionId) {
          session = await CallSession.findById(socket.callSessionId);
          if (session && !session.endedAt) {
            session.endedAt = new Date();
            await session.save();
          }
          socket.callSessionId = null;
        }

        // ✅ Only create call summary message ONCE
        if (session) {
          const appointment = await Appointment.findById(appointmentId)
            .populate("doctorId", "name")
            .populate("patientId", "name");

          const durationMs = session.endedAt - session.startedAt;
          const totalSeconds = Math.floor(durationMs / 1000);
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = totalSeconds % 60;
          const duration = `${minutes}:${seconds.toString().padStart(2, "0")}`;

          const doctor = appointment.doctorId;
          const patient = appointment.patientId;

          const message = await Message.create({
            appointment: appointmentId,
            sender: session.initiatedBy,
            senderRole: "system",
            content: `Call duration: ${duration}`,
          });

          io.to(room).emit("new_message", message);
        }

        // 🔥 THIS IS THE IMPORTANT PART
        // Always end call for everyone
        io.to(room).emit("call_ended");

        console.log("📴 Call ended for room:", room);
      } catch (err) {
        console.error("END CALL ERROR:", err);
      }
    });

    // 🔁 (future) WebRTC signaling already correct
    socket.on("webrtc_signal", ({ appointmentId, signal }) => {
      const room = `appointment_${appointmentId}`;
      socket.to(room).emit("webrtc_signal", { signal });
    });

    socket.on("disconnect", async () => {
      if (socket.callSessionId) {
        await CallSession.findByIdAndUpdate(socket.callSessionId, {
          endedAt: new Date(),
        });
      }
      console.log("Socket disconnected:", socket.user._id.toString());
    });

    // =========================
    // 💬 CHAT MESSAGE EVENTS
    // =========================
    socket.on("send_message", async ({ appointmentId, content }) => {
      try {
        const appointment = await Appointment.findById(appointmentId);
        // if (!appointment || appointment.status !== "approved") return;
        if (!appointment || appointment.status !== "accepted") return;

        const message = await Message.create({
          appointment: appointmentId, // ✅ correct field name
          sender: socket.user._id,
          senderRole: socket.user.role, // ✅ REQUIRED
          content,
        });

        const room = `appointment_${appointmentId}`;
        io.to(room).emit("new_message", message);

        console.log("💬 Message saved:", message._id.toString());
      } catch (err) {
        console.error("SEND MESSAGE ERROR:", err);
      }
    });
  });
};

module.exports = { socketAuth, setupSocketHandlers };
