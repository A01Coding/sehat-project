import api from "./api";

export const getPendingDoctors = async () => {
  const res = await api.get("/admin/doctors");
  return res.data;
};

export const approveDoctor = async (id) => {
  const res = await api.put(`/admin/approve/${id}`);
  return res.data;
};

export const rejectDoctor = async (id, reason) => {
  const res = await api.put(`/admin/reject/${id}`, { reason });
  return res.data;
};
