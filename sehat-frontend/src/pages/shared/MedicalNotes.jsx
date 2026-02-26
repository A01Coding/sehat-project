import { useEffect, useState } from "react";
import api from "../../services/api";

// export default function MedicalNotes({ appointmentId }) {
// const user = JSON.parse(localStorage.getItem("user"));
// const isDoctor = user?.role === "doctor";

export default function MedicalNotes({
  appointmentId,
  user,
  appointmentStatus,
}) {
  const isDoctor = user?.role === "doctor";
  const isEditable = isDoctor && appointmentStatus === "accepted";

  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({
    diagnosis: "",
    symptoms: "",
    prescription: "",
    additionalNotes: "",
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchNotes();
  }, [appointmentId]);

  const fetchNotes = async () => {
    const res = await api.get(`/medical-notes/appointment/${appointmentId}`);
    setNotes(res.data);
  };

  const handleSubmit = async () => {
    if (editingId) {
      await api.put(`/medical-notes/${editingId}`, form);
    } else {
      await api.post("/medical-notes", {
        appointmentId,
        ...form,
      });
    }

    setForm({
      diagnosis: "",
      symptoms: "",
      prescription: "",
      additionalNotes: "",
    });
    setEditingId(null);
    fetchNotes();
  };

  const startEdit = (note) => {
    setEditingId(note._id);
    setForm({
      diagnosis: note.diagnosis || "",
      symptoms: note.symptoms || "",
      prescription: note.prescription || "",
      additionalNotes: note.additionalNotes || "",
    });
  };

  const deleteNote = async (id) => {
    if (!confirm("Delete this consultation?")) return;

    await api.delete(`/medical-notes/${id}`);
    fetchNotes();
  };

  return (
    <div className="border rounded p-4 bg-white">
      <h3 className="text-lg font-semibold mb-4">Medical Notes</h3>

      {/* 🧑‍⚕️ DOCTOR FORM */}
      {/* {isDoctor && ( */}
      {isEditable && (
        <div className="mb-6 space-y-2">
          <input
            className="w-full border p-2 rounded"
            placeholder="Diagnosis"
            value={form.diagnosis}
            onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
          />

          <input
            className="w-full border p-2 rounded"
            placeholder="Symptoms"
            value={form.symptoms}
            onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
          />

          <input
            className="w-full border p-2 rounded"
            placeholder="Prescription"
            value={form.prescription}
            onChange={(e) => setForm({ ...form, prescription: e.target.value })}
          />

          <textarea
            className="w-full border p-2 rounded"
            placeholder="Additional notes"
            value={form.additionalNotes}
            onChange={(e) =>
              setForm({ ...form, additionalNotes: e.target.value })
            }
          />

          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            {editingId ? "Update Note" : "Add Note"}
          </button>
        </div>
      )}

      {/* 📄 NOTES LIST (READ-ONLY FOR PATIENTS) */}
      {notes.length === 0 && (
        <p className="text-sm text-gray-500">No notes yet.</p>
      )}

      {/* {notes.map((note) => ( */}
      {notes.map((note) => (
        <div key={note._id} className="mb-4 p-3 border rounded bg-gray-50">
          {note.isDeleted ? (
            <div className="text-sm text-red-600">
              <p className="font-semibold">🗑️ Consultation deleted</p>
              <p>Created: {new Date(note.createdAt).toLocaleString()}</p>
              <p>
                Deleted:{" "}
                {note.deletedAt
                  ? new Date(note.deletedAt).toLocaleString()
                  : "—"}
              </p>
            </div>
          ) : (
            <>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Dr. {note.doctor?.name}</span>
                <span>{new Date(note.createdAt).toLocaleString()}</span>
              </div>

              <p>
                <strong>Diagnosis:</strong> {note.diagnosis}
              </p>
              <p>
                <strong>Symptoms:</strong> {note.symptoms}
              </p>
              <p>
                <strong>Prescription:</strong> {note.prescription}
              </p>
              <p>
                <strong>Notes:</strong> {note.additionalNotes}
              </p>

              {/* {isDoctor && ( */}
              {isEditable && (
                <>
                  <button
                    onClick={() => startEdit(note)}
                    className="mt-2 text-sm text-blue-600"
                  >
                    Edit
                  </button>

                  {!note.isDeleted && (
                    <button
                      onClick={() => deleteNote(note._id)}
                      className="mt-2 ml-3 text-sm text-red-600"
                    >
                      Delete
                    </button>
                  )}
                </>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
