import toast from "react-hot-toast";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api"; // adjust if needed

import {
  getDoctorAppointments,
  updateAppointmentStatus,
} from "../../services/appointmentService";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import { deleteAppointment } from "../../services/appointmentService";
import StatusBadge from "../../components/StatusBadge";

import { useAuth } from "../../context/AuthContext";

const DoctorDashboard = () => {
  const { user } = useAuth();
  console.log("Logged in user:", user);

  return <div>Doctor Dashboard</div>;
};

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notesMap, setNotesMap] = useState({});

  const fetchAppointments = async () => {
    try {
      const data = await getDoctorAppointments();
      setAppointments(data);
    } catch (err) {
      // console.error("Failed to load appointments");
      setError("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatus = async (id, status) => {
    try {
      await updateAppointmentStatus(id, status);
      setAppointments(
        appointments.map((a) => (a._id === id ? { ...a, status } : a)),
      );
    } catch (err) {
      // alert("Update failed");
      toast.error("Update failed");
    }
  };

  const saveNotes = async (id) => {
    try {
      await api.put(`/appointments/notes/${id}`, {
        notes: notesMap[id],
      });

      // alert("Notes saved");
      toast.success("Notes saved");

      // update UI instantly
      setAppointments(
        appointments.map((a) =>
          a._id === id ? { ...a, notes: notesMap[id] } : a,
        ),
      );
    } catch (err) {
      // alert("Failed to save notes");
      toast.error("Failed to save notes");
    }
  };

  const handleDelete = async (id) => {
    console.log("DELETE CLICKED:", id);

    if (!confirm("Delete this appointment permanently?")) return;

    try {
      await deleteAppointment(id);
      console.log("DELETE SUCCESS");

      setAppointments(appointments.filter((a) => a._id !== id));
    } catch (err) {
      console.log("DELETE ERROR:", err);
      // alert("Delete failed");
      toast.error("Delete failed");
    }
  };

  const markCompleted = async (id) => {
    if (!confirm("Mark this appointment as completed?")) return;

    try {
      await api.post(`/appointments/${id}/complete`);

      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status: "completed" } : a)),
      );

      toast.success("Appointment marked as completed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  // if (loading) return <p className="p-4">Loading...</p>;
  if (loading) return <Loader text="Loading appointments..." />;

  return (
    <div className="p-6">
      {/* <h1 className="text-2xl font-bold mb-4">My Appointments</h1> */}
      <h1 className="text-xl sm:text-2xl font-bold mb-4">My Appointments</h1>

      <Link
        to="/doctor/profile"
        className="inline-block mb-4 bg-blue-600 text-white px-4 py-2 rounded"
      >
        Edit My Profile
      </Link>

      {/* {appointments.length === 0 && <p>No appointments yet</p>} */}
      {appointments.length === 0 && (
        <p className="text-gray-500">No appointment requests at the moment.</p>
      )}

      <ErrorMessage message={error} />

      {appointments.map((appt) => (
        // <div key={appt._id} className="card mb-3">
        <div key={appt._id} className="border p-4 rounded mb-3">
          <p>
            {/* <strong>Patient:</strong> {appt.patient.name} */}
            <strong>Patient:</strong> {appt.patientId?.name || "Unknown"}
          </p>
          {/* <p>
            <strong>Date:</strong> {appt.date}
          </p> */}
          <p>
            {/* <strong>Date:</strong> {appt.date} */}
            <strong>Date:</strong> {new Date(appt.date).toLocaleDateString()}
          </p>
          <p>
            <strong>Time:</strong> {appt.time}
          </p>
          <div className="mt-1">
            <StatusBadge status={appt.status} />
          </div>

          {/* {appt.status === "approved" && ( */}
          {appt.status === "accepted" && (
            <>
              <div className="flex gap-2 mt-2">
                <Link
                  to={`/appointments/${appt._id}`}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Open Chat
                </Link>

                <button
                  onClick={() => markCompleted(appt._id)}
                  className="bg-purple-600 text-white px-3 py-1 rounded"
                >
                  Mark Completed
                </button>
              </div>

              <textarea
                className="w-full border rounded p-2 mt-2"
                placeholder="Add consultation notes..."
                value={notesMap[appt._id] ?? appt.notes ?? ""}
                onChange={(e) =>
                  setNotesMap({
                    ...notesMap,
                    [appt._id]: e.target.value,
                  })
                }
              />

              <button
                onClick={() => saveNotes(appt._id)}
                className="bg-blue-600 text-white px-3 py-1 rounded mt-2"
              >
                Save Notes
              </button>
            </>
          )}

          {appt.status === "completed" && (
            <Link
              to={`/appointments/${appt._id}`}
              className="bg-gray-600 text-white px-3 py-1 rounded"
            >
              View Chats
            </Link>
          )}

          {/* {appt.status === "pending" && (
            // <div className="mt-2 flex gap-2">
            <div className="mt-2 flex flex-col sm:flex-row gap-2">
              <button
                // onClick={() => handleStatus(appt._id, "accepted")}
                onClick={() => handleStatus(appt._id, "approved")}
                className="bg-green-600 text-white px-3 py-1 rounded"
                // className="btn-secondary"
              >
                Accept
              </button>

              <button
                onClick={() => handleStatus(appt._id, "rejected")}
                className="bg-red-600 text-white px-3 py-1 rounded"
                // className="btn-danger"
              >
                Reject
              </button>
            </div>
          )} */}

          {appt.status === "pending" && (
            <div className="mt-2 flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => handleStatus(appt._id, "accepted")}
                className="bg-green-600 text-white px-3 py-1 rounded"
              >
                Accept
              </button>

              <button
                onClick={() => handleStatus(appt._id, "rejected")}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Reject
              </button>
            </div>
          )}

          {appt.status === "accepted" && (
            <p className="text-sm text-green-600 mt-2">
              Appointment accepted. Consultation available.
            </p>
          )}

          {appt.status === "rejected" && (
            <p className="text-sm text-red-600 mt-2">Appointment rejected.</p>
          )}

          {appt.status === "cancelled" && (
            <button
              onClick={() => handleDelete(appt._id)}
              className="bg-gray-700 text-white px-3 py-1 rounded mt-2"
            >
              Delete
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
