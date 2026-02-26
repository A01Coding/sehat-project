import api from "./api";

export const getNotesByAppointment = (appointmentId) =>
  api.get(`/medical-notes/appointment/${appointmentId}`);

export const createMedicalNote = (data) => api.post("/medical-notes", data);

export const updateMedicalNote = (noteId, data) =>
  api.put(`/medical-notes/${noteId}`, data);
