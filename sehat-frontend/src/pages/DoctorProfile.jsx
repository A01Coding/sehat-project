import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";

const DoctorProfile = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await api.get(`/doctors/${id}`);
        setDoctor(res.data);
      } catch (err) {
        console.error(err);
        setError("Doctor not found");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 card">
      <h1 className="text-2xl font-bold mb-2">{doctor.name}</h1>

      <p className="text-gray-600 mb-1">
        <strong>Email:</strong> {doctor.email}
      </p>

      <p className="text-gray-600">
        <strong>Specialization:</strong> {doctor.specialization || "General"}
      </p>
    </div>
  );
};

export default DoctorProfile;
