import api from "./api";

export const getDoctors = async () => {
  const res = await api.get("/doctors");
  return res.data;
};

export const createDoctorProfile = async (data) => {
  const res = await api.post("/doctors/profile", data);
  return res.data;
};
