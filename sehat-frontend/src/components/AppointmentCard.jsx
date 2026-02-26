import { Link, useNavigate } from "react-router-dom";
import StatusBadge from "./StatusBadge";

export default function AppointmentCard({
  appt,
  onCancel,
  onDelete,
  onReschedule,
}) {
  const navigate = useNavigate();

  const goToDetails = () => {
    navigate(`/appointments/${appt._id}`);
  };

  return (
    <div
      onClick={goToDetails}
      className="border p-4 sm:p-6 rounded mb-3 flex flex-col sm:flex-row justify-between sm:items-center gap-4 cursor-pointer hover:shadow-md transition"
    >
      <div>
        <p>
          <strong>Doctor:</strong> {appt.doctorId?.name}
        </p>
        <p>
          <strong>Date:</strong> {new Date(appt.date).toLocaleDateString()}
        </p>
        <p>
          <strong>Time:</strong> {appt.time}
        </p>

        {/* SAFE link */}
        <Link
          to={`/doctors/${appt.doctorId._id}`}
          onClick={(e) => e.stopPropagation()}
          className="text-blue-600 hover:underline mt-2 inline-block"
        >
          View Profile
        </Link>

        <StatusBadge status={appt.status} />
      </div>

      {/* Buttons column */}
      <div
        className="flex flex-col sm:items-end gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* View details for accepted & completed */}
        {["accepted", "completed"].includes(appt.status) && (
          <button
            onClick={() => navigate(`/appointments/${appt._id}`)}
            className={`px-3 py-1 rounded text-white ${
              appt.status === "accepted" ? "bg-green-600" : "bg-gray-600"
            }`}
          >
            {appt.status === "accepted" ? "Open Chat" : "View Chats"}
          </button>
        )}

        {/* Pending actions */}
        {appt.status === "pending" && onReschedule && (
          <button
            className="btn-primary block"
            onClick={() => onReschedule(appt._id)}
          >
            Reschedule
          </button>
        )}

        {appt.status === "pending" && onCancel && (
          <button
            className="btn-danger block"
            onClick={() => onCancel(appt._id)}
          >
            Cancel
          </button>
        )}

        {/* Delete for cancelled or completed */}
        {["cancelled", "completed"].includes(appt.status) && onDelete && (
          <button
            className="bg-gray-700 text-white px-3 py-1 rounded block"
            onClick={() => onDelete(appt._id)}
          >
            Delete
          </button>
        )}

        {/* Status messages */}
        {appt.status === "pending" && (
          <p className="text-green-600 mt-2 text-sm">
            Appointment request sent. Waiting for doctor approval.
          </p>
        )}

        {appt.status === "rescheduled" && (
          <p className="text-blue-600 mt-2 text-sm">
            Reschedule request sent to doctor.
          </p>
        )}

        {appt.status === "completed" && (
          <p className="text-gray-600 mt-2 text-sm">
            Consultation completed. You can view medical notes.
          </p>
        )}

        {/* Doctor notes preview */}
        {appt.notes && (
          <div className="mt-2 text-sm text-gray-700 bg-gray-50 p-2 rounded">
            <strong>Doctor Notes:</strong>
            <p>{appt.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
