const appointmentBookedEmail = ({ patientName, doctorName, date }) => ({
  subject: "Appointment Request Submitted",
  html: `
    <h3>Appointment Request Sent</h3>
    <p>Hello ${patientName},</p>
    <p>Your appointment request with <strong>Dr. ${doctorName}</strong> has been submitted.</p>
    <p><strong>Date:</strong> ${new Date(date).toLocaleString()}</p>
    <p>You will be notified once the doctor responds.</p>
  `,
});

const appointmentAcceptedEmail = ({ patientName, doctorName, date }) => ({
  subject: "Appointment Confirmed",
  html: `
    <h3>Appointment Confirmed</h3>
    <p>Hello ${patientName},</p>
    <p>Your appointment with <strong>Dr. ${doctorName}</strong> has been confirmed.</p>
    <p><strong>Date:</strong> ${new Date(date).toLocaleString()}</p>
    <p>Please be available on time.</p>
  `,
});

const appointmentRejectedEmail = ({ patientName, doctorName }) => ({
  subject: "Appointment Request Rejected",
  html: `
    <h3>Appointment Rejected</h3>
    <p>Hello ${patientName},</p>
    <p>Your appointment request with <strong>Dr. ${doctorName}</strong> was not accepted.</p>
    <p>Please try booking another time.</p>
  `,
});

const appointmentReminderEmail = ({ patientName, doctorName, date }) => ({
  subject: "Appointment Reminder",
  html: `
    <h3>Appointment Reminder</h3>
    <p>Hello ${patientName},</p>
    <p>This is a reminder for your appointment with <strong>Dr. ${doctorName}</strong>.</p>
    <p><strong>Date:</strong> ${new Date(date).toLocaleString()}</p>
    <p>Please be on time.</p>
  `,
});

module.exports = {
  appointmentBookedEmail,
  appointmentAcceptedEmail,
  appointmentRejectedEmail,
  appointmentReminderEmail,
};
