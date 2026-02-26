import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        // ✅ CORRECT endpoint
        const res = await axios.get("/api/doctors");
        setDoctors(res.data);
      } catch (error) {
        console.error("Error fetching doctors:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  if (loading) {
    return <p className="text-center mt-10">Loading doctors...</p>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-semibold mb-8 text-center">Our Doctors</h1>

      {doctors.length === 0 ? (
        <p className="text-center text-gray-600">
          No doctors available at the moment.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <div
              key={doctor._id}
              className="border rounded-lg p-5 bg-white shadow-sm"
            >
              <h3 className="text-lg font-medium">{doctor.name}</h3>
              <p className="text-gray-600 text-sm">{doctor.email}</p>

              <p className="mt-2 text-sm">
                <strong>Specialization:</strong> {doctor.specialization || "—"}
              </p>

              <p className="text-sm">
                <strong>Experience:</strong>{" "}
                {doctor.experience ? `${doctor.experience} years` : "—"}
              </p>

              <p className="text-sm">
                <strong>Location:</strong> {doctor.location || "—"}
              </p>

              <Link
                to={`/doctors/${doctor._id}`}
                className="inline-block mt-4 text-blue-600 hover:underline text-sm"
              >
                View Profile →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Doctors;
