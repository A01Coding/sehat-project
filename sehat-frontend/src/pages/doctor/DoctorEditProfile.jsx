import { useEffect, useState } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const TIME_OPTIONS = [
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
];

const DoctorEditProfile = () => {
  const [form, setForm] = useState({
    name: "",
    specialization: "",
    experience: "",
    location: "",
    availableDays: [],
    workingHours: {
      start: "",
      end: "",
    },
  });

  useEffect(() => {
    const loadProfile = async () => {
      const doctorRes = await api.get("/doctors/me");

      try {
        // const res = await api.get("/auth/me");
        // const user = res.data;

        // const doctorRes = await api.get(`/doctors/${user._id}`);
        const d = doctorRes.data;

        setForm({
          name: d.name || user.name || "",
          specialization: d.specialization || "",
          experience: d.experience || "",
          location: d.location || "",
          availableDays: d.availableDays || [],
          workingHours: {
            start: d.workingHours?.start || "",
            end: d.workingHours?.end || "",
          },
        });
      } catch (err) {
        console.error(err);
      }
    };

    loadProfile();
  }, []);

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day],
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      experience: Number(form.experience),
      availableTime: `${form.workingHours.start}-${form.workingHours.end}`,
    };

    await api.put("/doctors/me", payload);

    // alert("Profile updated successfully!");
    toast.success("Profile updated successfully!");
  };

  return (
    <form onSubmit={submit} className="card max-w-md mx-auto mt-6">
      <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>

      {/* Name */}
      <input
        className="input"
        placeholder="Full Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />

      <input
        className="input mt-2"
        placeholder="Specialization"
        value={form.specialization}
        onChange={(e) => setForm({ ...form, specialization: e.target.value })}
      />

      <input
        className="input mt-2"
        type="number"
        placeholder="Experience (years)"
        value={form.experience}
        onChange={(e) => setForm({ ...form, experience: e.target.value })}
      />

      <input
        className="input mt-2"
        placeholder="Location"
        value={form.location}
        onChange={(e) => setForm({ ...form, location: e.target.value })}
      />

      {/* Available Days */}
      <div className="mt-4">
        <p className="font-medium mb-2">Available Days</p>
        <div className="grid grid-cols-4 gap-2">
          {WEEK_DAYS.map((day) => (
            <label key={day} className="flex items-center gap-1">
              <input
                type="checkbox"
                checked={form.availableDays.includes(day)}
                onChange={() => toggleDay(day)}
              />
              {day}
            </label>
          ))}
        </div>
      </div>

      {/* Working Hours */}
      <div className="mt-4">
        <p className="font-medium mb-2">Working Hours</p>

        <select
          className="input"
          value={form.workingHours.start}
          onChange={(e) =>
            setForm({
              ...form,
              workingHours: {
                ...form.workingHours,
                start: e.target.value,
              },
            })
          }
        >
          <option value="">Start Time</option>
          {TIME_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          className="input mt-2"
          value={form.workingHours.end}
          onChange={(e) =>
            setForm({
              ...form,
              workingHours: {
                ...form.workingHours,
                end: e.target.value,
              },
            })
          }
        >
          <option value="">End Time</option>
          {TIME_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <button className="btn-primary mt-4">Save Changes</button>
    </form>
  );
};

export default DoctorEditProfile;
