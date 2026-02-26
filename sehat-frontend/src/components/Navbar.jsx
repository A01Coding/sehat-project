import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const isAuthenticated = Boolean(token);

  console.log("NAV AUTH:", { user, token });

  const handleLogout = () => {
    logout(); // should remove token + user
    navigate("/");
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
      {/* Logo */}
      <Link to="/" className="text-xl font-bold text-blue-600">
        Sehat
      </Link>

      {/* Links */}
      <ul className="flex gap-6 items-center text-gray-700 font-medium">
        <li>
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>
        </li>

        <li>
          <Link to="/doctors" className="hover:text-blue-600">
            Doctors
          </Link>
        </li>

        {!isAuthenticated && (
          <>
            <li>
              <Link to="/login" className="hover:text-blue-600">
                Login
              </Link>
            </li>
            <li>
              <Link
                to="/register"
                className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </li>
          </>
        )}

        {isAuthenticated && (
          <>
            {user?.role === "patient" && (
              <li>
                <Link to="/patient/dashboard" className="hover:text-blue-600">
                  Dashboard
                </Link>
              </li>
            )}

            {user?.role === "doctor" && (
              <li>
                <Link to="/doctor/dashboard" className="hover:text-blue-600">
                  Dashboard
                </Link>
              </li>
            )}

            {user?.role === "admin" && (
              <li>
                <Link to="/admin/dashboard" className="hover:text-blue-600">
                  Admin
                </Link>
              </li>
            )}

            <li>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600"
              >
                Logout
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}
