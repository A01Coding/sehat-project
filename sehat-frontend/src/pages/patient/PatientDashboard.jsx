import { useEffect, useState } from "react";
import { getDoctors } from "../../services/doctorService";
import toast from "react-hot-toast";
import {
  bookAppointment,
  getPatientAppointments,
  cancelAppointment,
  deleteAppointment,
  rescheduleAppointment,
} from "../../services/appointmentService";

import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import AppointmentCard from "../../components/AppointmentCard";
import { Link } from "react-router-dom";

const isPast = (date) => {
  return new Date(date) < new Date().setHours(0, 0, 0, 0);
};

export default function PatientDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [dates, setDates] = useState({});
  const [times, setTimes] = useState({});

  const [search, setSearch] = useState(""); // 🔍 SEARCH STATE

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleId, setRescheduleId] = useState(null);

  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
  ];

  const isTimeInRange = (time, start, end) => {
    const toMinutes = (t) => {
      const [hour, min, period] = t.match(/(\d+):(\d+) (\w+)/).slice(1);
      let h = parseInt(hour);
      if (period === "PM" && h !== 12) h += 12;
      if (period === "AM" && h === 12) h = 0;
      return h * 60 + parseInt(min);
    };

    return (
      toMinutes(time) >= toMinutes(start) && toMinutes(time) <= toMinutes(end)
    );
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const docs = await getDoctors();
        const appts = await getPatientAppointments();
        setDoctors(docs);
        setAppointments(appts);
      } catch {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // 🔍 FILTER LOGIC
  const filteredDoctors = doctors.filter((doc) => {
    const name = typeof doc.userId === "object" ? doc.userId.name || "" : "";

    const specialization = doc.specialization || "";

    return `${name} ${specialization}`
      .toLowerCase()
      .includes(search.toLowerCase().trim());
  });

  // const upcomingAppointments = appointments.filter(
  //   (a) => !isPast(a.date) && a.status !== "cancelled",
  // );

  // const pastAppointments = appointments.filter(
  //   (a) => isPast(a.date) || a.status === "cancelled",
  // );

  const upcomingAppointments = appointments.filter(
    (a) =>
      !isPast(a.date) &&
      ["pending", "accepted", "rescheduled"].includes(a.status),
  );

  const pastAppointments = appointments.filter(
    (a) =>
      isPast(a.date) ||
      ["completed", "cancelled", "rejected"].includes(a.status),
  );

  const handleBook = async (doctorId) => {
    const date = dates[doctorId];
    const time = times[doctorId];
    // if (!date || !time) return alert("Select date & time");
    if (!date || !time) return toast.error("Select date & time");

    try {
      const res = await bookAppointment({ doctorId, date, time });
      setAppointments([...appointments, res.appointment || res]);
      setDates({ ...dates, [doctorId]: "" });
      setTimes({ ...times, [doctorId]: "" });
    } catch {
      // alert("Failed to book appointment");
      toast.error("Failed to book appointment");
    }
  };

  const handleCancel = async (id) => {
    if (!confirm("Cancel this appointment?")) return;
    await cancelAppointment(id);

    setAppointments(
      appointments.map((a) =>
        a._id === id ? { ...a, status: "cancelled" } : a,
      ),
    );
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this appointment permanently?")) return;
    await deleteAppointment(id);
    setAppointments(appointments.filter((a) => a._id !== id));
  };

  const handleReschedule = async () => {
    if (!rescheduleDate || !rescheduleTime)
      // return alert("Select date and time");
      return toast.error("Select date and time");

    const res = await rescheduleAppointment(rescheduleId, {
      date: rescheduleDate,
      time: rescheduleTime,
    });

    setAppointments(
      appointments.map((a) =>
        a._id === res.appointment._id ? res.appointment : a,
      ),
    );

    setRescheduleId(null);
    setRescheduleDate("");
    setRescheduleTime("");
  };

  if (loading) return <Loader text="Loading dashboard..." />;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Patient Dashboard</h1>
      {error && <ErrorMessage message={error} />}

      {/* Doctors */}
      <h2 className="text-xl font-semibold mb-2">Available Doctors</h2>

      {/* 🔍 SEARCH INPUT */}
      <input
        type="text"
        placeholder="Search doctor by name or specialization..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-2 border rounded mb-4"
      />

      {/* EMPTY STATE */}
      {filteredDoctors.length === 0 && (
        <div className="text-gray-500 text-center py-6">
          No doctors match your search.
        </div>
      )}

      {/* DOCTOR LIST */}
      {filteredDoctors.map((doc) => (
        // <div key={doc._id} className="border p-4 rounded mb-3">
        <div key={doc._id} className="border p-4 sm:p-6 rounded mb-3">
          <p className="font-semibold">{doc.userId.name}</p>
          <p className="text-sm text-gray-600">{doc.userId.email}</p>

          <p className="text-sm text-gray-600">
            Specialization:{" "}
            <span className="font-medium">
              {doc.specialization || "General"}
            </span>
          </p>

          <p>Experience: {doc.experience} years</p>
          <p>Location: {doc.location}</p>
          <p>Available: {doc.availableDays.join(", ")}</p>
          <p>Time: {doc.availableTime}</p>

          <Link
            to={`/doctors/${doc.userId._id}`}
            className="text-blue-600 hover:underline mt-2 inline-block"
          >
            View Profile
          </Link>

          <input
            type="date"
            className="border p-1 mt-2 mr-2"
            value={dates[doc.userId._id] || ""}
            onChange={(e) =>
              setDates({ ...dates, [doc.userId._id]: e.target.value })
            }
          />

          {/* <input
            type="time"
            className="border p-1 mt-2 mr-2"
            value={times[doc.userId._id] || ""}
            onChange={(e) =>
              setTimes({ ...times, [doc.userId._id]: e.target.value })
            }
          /> */}

          <select
            value={times[doc.userId._id] || ""}
            onChange={(e) =>
              setTimes({ ...times, [doc.userId._id]: e.target.value })
            }
            className="border p-1 mt-2 mr-2"
          >
            <option value="">Select time</option>

            {timeSlots
              .filter((slot) =>
                isTimeInRange(
                  slot,
                  doc.workingHours?.start || "09:00 AM",
                  doc.workingHours?.end || "05:00 PM",
                ),
              )
              .map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
          </select>

          <button
            onClick={() => handleBook(doc.userId._id)}
            // className="bg-blue-600 text-white px-3 py-1 rounded"
            className="bg-blue-600 text-white px-4 py-2 rounded w-full sm:w-auto"
          >
            Book
          </button>
        </div>
      ))}

      {/* Upcoming */}
      <h2 className="text-xl font-semibold mt-6">Upcoming Appointments</h2>

      {upcomingAppointments.length === 0 && (
        <div className="text-gray-500 mt-2">
          You have no upcoming appointments.
        </div>
      )}

      {upcomingAppointments.map((appt) => (
        <AppointmentCard
          key={appt._id}
          appt={appt}
          onCancel={handleCancel}
          onReschedule={setRescheduleId}
        />
      ))}

      {/* Past */}
      <h2 className="text-xl font-semibold mt-8">Appointment History</h2>

      {pastAppointments.length === 0 && (
        <div className="text-gray-500 mt-2">No past appointments yet.</div>
      )}

      {pastAppointments.map((appt) => (
        <AppointmentCard key={appt._id} appt={appt} onDelete={handleDelete} />
      ))}

      {/* Reschedule Modal */}
      {rescheduleId && (
        // <div className="card mt-4">
        <div className="flex flex-col sm:flex-row gap-2 mt-2">
          <h3 className="font-semibold mb-2">Reschedule Appointment</h3>

          <input
            type="date"
            // className="border p-2 rounded mr-2"
            className="border p-2 rounded w-full sm:w-auto"
            value={rescheduleDate}
            onChange={(e) => setRescheduleDate(e.target.value)}
          />

          <input
            type="time"
            // className="border p-2 rounded mr-2"
            className="border p-2 rounded w-full sm:w-auto"
            value={rescheduleTime}
            onChange={(e) => setRescheduleTime(e.target.value)}
          />

          <button className="btn-secondary" onClick={handleReschedule}>
            Confirm
          </button>
        </div>
      )}
    </div>
  );
}
