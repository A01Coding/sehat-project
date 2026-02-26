import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import { getPendingDoctors, approveDoctor } from "../../services/adminService";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import { rejectDoctor } from "../../services/adminService";

const StatCard = ({ title, value }) => (
  <div className="border rounded p-4 text-center bg-white shadow-sm">
    <h3 className="text-gray-600 text-sm">{title}</h3>
    <p className="text-2xl font-bold text-gray-800">{value}</p>
  </div>
);

export default function AdminDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [approvingId, setApprovingId] = useState(null);
  const [rejectReason, setRejectReason] = useState({});
  const [rejectingId, setRejectingId] = useState(null);

  const fetchData = async () => {
    try {
      setError("");
      setLoading(true);

      const [doctorsData, statsRes] = await Promise.all([
        getPendingDoctors(),
        api.get("/admin/stats"),
      ]);

      setDoctors(doctorsData);
      setStats(statsRes.data);
    } catch (err) {
      setError("Failed to load admin dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (id) => {
    try {
      setApprovingId(id);
      await approveDoctor(id);

      setDoctors((prev) => prev.filter((doc) => doc._id !== id));
    } catch {
      // alert("Approval failed");
      toast.error("Approval failed");
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (id) => {
    try {
      setRejectingId(id);
      await rejectDoctor(id, rejectReason[id] || "");

      setDoctors((prev) => prev.filter((doc) => doc._id !== id));
    } catch {
      // alert("Rejection failed");
      toast.error("Rejection failed");
    } finally {
      setRejectingId(null);
    }
  };

  if (loading) return <Loader text="Loading dashboard..." />;

  return (
    <div className="p-6">
      <ErrorMessage message={error} />

      {stats && stats.totalUsers > 0 ? (
        // <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard title="Total Users" value={stats.totalUsers} />
          <StatCard title="Doctors" value={stats.totalDoctors} />
          <StatCard title="Patients" value={stats.totalPatients} />
          <StatCard title="Appointments" value={stats.totalAppointments} />
        </div>
      ) : (
        <p className="text-gray-500 mb-6">No users found in the system.</p>
      )}

      <Link
        to="/admin/users"
        className="inline-block mb-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
      >
        View All Users
      </Link>

      <h1 className="text-2xl font-bold mb-4">Pending Doctors</h1>

      {doctors.length === 0 && (
        <p className="text-gray-600">No pending requests</p>
      )}

      {doctors.map((doc) => (
        <div
          key={doc._id}
          className="border p-4 rounded mb-4 bg-white shadow-sm"
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="font-semibold">{doc.name}</p>
              <p className="text-sm text-gray-600">{doc.email}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleApprove(doc._id)}
                disabled={approvingId === doc._id}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded"
              >
                Approve
              </button>

              <button
                onClick={() => handleReject(doc._id)}
                disabled={rejectingId === doc._id}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded"
              >
                Reject
              </button>
            </div>
          </div>

          <textarea
            className="w-full border rounded p-2 mt-3"
            placeholder="Reason for rejection (optional)"
            value={rejectReason[doc._id] || ""}
            onChange={(e) =>
              setRejectReason({
                ...rejectReason,
                [doc._id]: e.target.value,
              })
            }
          />
        </div>
      ))}
    </div>
  );
}
