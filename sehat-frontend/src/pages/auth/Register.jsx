import { useState } from "react";
import { useEffect } from "react";

import { useNavigate } from "react-router-dom";
import { registerUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");

  // ✅ specialization state
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState("");
  const [location, setLocation] = useState("");
  const [availableDays, setAvailableDays] = useState([]);
  const [availableTime, setAvailableTime] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const TIME_SLOTS = [
    "8:00 AM - 12:00 PM",
    "9:00 AM - 2:00 PM",
    "2:00 PM - 6:00 PM",
    "6:00 PM - 10:00 PM",
  ];

  const { login } = useAuth();
  const navigate = useNavigate();

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const handleDayChange = (day) => {
    setAvailableDays((prevDays) =>
      prevDays.includes(day)
        ? prevDays.filter((d) => d !== day)
        : [...prevDays, day],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const payload = {
        name,
        email,
        password,
        role,
      };

      // ✅ only send specialization for doctors
      if (role === "doctor") {
        payload.specialization = specialization;
        payload.experience = Number(experience);
        payload.location = location;
        payload.availableDays = availableDays;
        payload.availableTime = availableTime;
      }

      const data = await registerUser(payload);

      // Doctor → wait for approval
      if (role === "doctor") {
        if (availableDays.length === 0) {
          return setError("Please select at least one available day");
        }
        if (!availableTime) {
          return setError("Please select available time");
        } else {
          setMessage(
            "Registration successful. Please wait for admin approval.",
          );
          toast.success("Registration successful.");
          return;
        }
      }

      // Patient → auto login
      login(data);
      navigate("/patient/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      {/* <form onSubmit={handleSubmit} className="card w-96"> */}
      <form
        onSubmit={handleSubmit}
        className="card w-full max-w-md mx-auto p-4 sm:p-6"
      >
        {/* <h2 className="text-2xl mb-4 text-center">Register</h2> */}
        <h2 className="text-xl sm:text-2xl mb-4 text-center">Register</h2>

        {error && (
          <p className="text-red-500 text-sm mb-2 text-center">{error}</p>
        )}
        {message && (
          <p className="text-green-600 text-sm mb-2 text-center">{message}</p>
        )}

        <input
          type="text"
          placeholder="Full Name"
          className="w-full mb-3 p-2 border rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full mb-3 p-2 border rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-3 p-2 border rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <select
          className="w-full mb-3 p-2 border rounded"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>

        {/* ✅ Specialization (ONLY for doctors) */}
        {role === "doctor" && (
          <>
            <input
              type="text"
              placeholder="Specialization (e.g. Cardiologist)"
              className="w-full mb-3 p-2 border rounded"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              required
            />

            <input
              type="number"
              placeholder="Years of Experience"
              className="w-full mb-3 p-2 border rounded"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Location (City)"
              className="w-full mb-3 p-2 border rounded"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />

            <div className="mb-3">
              <p className="text-sm mb-1 font-medium">Available Days</p>
              <div className="grid grid-cols-3 gap-2">
                {DAYS.map((day) => (
                  <label key={day} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={availableDays.includes(day)}
                      onChange={() => handleDayChange(day)}
                    />
                    {day}
                  </label>
                ))}
              </div>
            </div>

            <select
              className="w-full mb-3 p-2 border rounded"
              value={availableTime}
              onChange={(e) => setAvailableTime(e.target.value)}
              required
            >
              <option value="">Select Available Time</option>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </>
        )}

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-2 rounded"
        >
          Register
        </button>
      </form>
    </div>
  );
}
