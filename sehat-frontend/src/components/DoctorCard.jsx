import { Link } from "react-router-dom";

const DoctorCard = ({ doctor }) => {
  return (
    <div className="border p-4 rounded shadow">
      <h3 className="text-lg font-semibold">{doctor.userId.name}</h3>

      <p className="text-sm text-gray-600">
        {doctor.specialization || "General"}
      </p>

      <Link
        to={`/doctors/${doctor.userId}`}
        className="text-blue-600 hover:underline mt-2 inline-block"
      >
        View Profile
      </Link>
    </div>
  );
};

export default DoctorCard;
