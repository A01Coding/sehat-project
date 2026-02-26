const cron = require("node-cron");
const Appointment = require("../models/Appointment");
const sendEmail = require("./sendEmail");
const logNotification = require("./logNotification");

const { appointmentReminderEmail } = require("./emailTemplates");

const startReminderJob = () => {
  console.log("⏰ Appointment reminder job started");

  // Runs every hour
  cron.schedule("0 * * * *", async () => {
    try {
      const now = new Date();
      const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      const appointments = await Appointment.find({
        date: { $gte: now, $lte: next24Hours },
        reminderSent: false,
        status: "accepted",
      }).populate("patient doctor");

      for (const appt of appointments) {
        await sendEmail({
          to: appt.patient.email,
          ...appointmentReminderEmail({
            patientName: appt.patient.name,
            doctorName: appt.doctor.name,
            date: appt.date,
          }),
        });

        await logNotification({
          user: appt.patient._id,
          type: "appointment_reminder",
        });

        appt.reminderSent = true;
        await appt.save();

        console.log("📧 Reminder sent to:", appt.patient.email);
      }
    } catch (error) {
      console.error("❌ Reminder job error:", error);
    }
  });
};

module.exports = { startReminderJob };
