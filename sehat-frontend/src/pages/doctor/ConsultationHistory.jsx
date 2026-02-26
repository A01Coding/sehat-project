import { useEffect, useState } from "react";
import api from "../../services/api";
import MedicalNotes from "../shared/MedicalNotes";

export default function ConsultationHistory() {
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  useEffect(() => {
    api.get("/appointments/history").then((res) => {
      setAppointments(res.data);
    });
  }, []);

  return (
    <div className="p-6 grid grid-cols-2 gap-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Consultation History</h2>

        {appointments.map((app) => (
          <div
            key={app._id}
            className="p-4 border rounded mb-3 cursor-pointer hover:bg-gray-50"
            onClick={() => setSelectedAppointment(app)}
          >
            <p className="font-semibold">{app.patient.name}</p>
            <p className="text-sm text-gray-500">{app.date}</p>
          </div>
        ))}
      </div>

      <div>
        {selectedAppointment && (
          <MedicalNotes appointmentId={selectedAppointment._id} />
        )}
      </div>
    </div>
  );
}
