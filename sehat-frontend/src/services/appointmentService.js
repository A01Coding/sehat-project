import api from "./api";

export const bookAppointment = async (data) => {
  const res = await api.post("/appointments", data);
  return res.data;
};

export const getPatientAppointments = async () => {
  const res = await api.get("/appointments/patient");
  return res.data;
};

export const getDoctorAppointments = async () => {
  const res = await api.get("/appointments/doctor");
  return res.data;
};

export const updateAppointmentStatus = async (id, status) => {
  const res = await api.put(`/appointments/${id}`, { status });
  return res.data;
};

export const cancelAppointment = async (id) => {
  const res = await api.put(`/appointments/cancel/${id}`);
  return res.data;
};

export const rescheduleAppointment = async (id, data) => {
  const res = await api.put(`/appointments/reschedule/${id}`, data);
  return res.data;
};

export const deleteAppointment = async (id) => {
  const res = await api.delete(`/appointments/${id}`);
  return res.data;
};
