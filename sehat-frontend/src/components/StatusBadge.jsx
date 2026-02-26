const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-green-100 text-green-800",
  rescheduled: "bg-blue-100 text-blue-800",
  completed: "bg-gray-200 text-gray-700",
  cancelled: "bg-red-100 text-red-700",
  rejected: "bg-red-100 text-red-700",
};

export default function StatusBadge({ status }) {
  if (!status) return null;

  return (
    <span
      className={`px-2 py-1 rounded text-xs font-semibold ${statusStyles[status] || "bg-gray-100 text-gray-600"}`}
    >
      {status.toUpperCase()}
    </span>
  );
}
