import { useState } from "react";
import { useEffect } from "react";

import { useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const [emailName, setEmailName] = useState("");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = `${emailName}@gmail.com`;

    try {
      const data = await loginUser({ email, password });

      login(data);

      if (data.role === "patient") navigate("/patient/dashboard");
      if (data.role === "doctor") navigate("/doctor/dashboard");
      if (data.role === "admin") navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        // className="bg-white p-6 rounded shadow-md w-80"
        className="bg-white p-4 sm:p-6 rounded shadow-md w-full max-w-md"
      >
        {/* <h2 className="text-2xl mb-4 text-center">Login</h2> */}
        <h2 className="text-xl sm:text-2xl mb-4 text-center">Login</h2>

        {error && (
          <p className="text-red-500 text-sm mb-3 text-center">{error}</p>
        )}

        {/* Email input with suffix */}
        <div className="relative mb-3">
          <input
            type="text"
            placeholder="Email"
            className="w-full p-2 border rounded pr-28 focus:outline-none focus:ring-2 focus:ring-primary"
            value={emailName}
            onChange={(e) => setEmailName(e.target.value.replace(/@.*/, ""))}
            required
          />

          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
            @gmail.com
          </span>
        </div>

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-3 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-primary"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          Login
        </button>
      </form>
    </div>
  );
}

// a change because of easily login (temprarily)
/*
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await loginUser({ email, password });

      login(data); // save user to context

      // Redirect based on role
      if (data.role === "patient") navigate("/patient/dashboard");
      if (data.role === "doctor") navigate("/doctor/dashboard");
      if (data.role === "admin") navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded shadow-md w-80"
      >
        <h2 className="text-2xl mb-4 text-center">Login</h2>

        {error && (
          <p className="text-red-500 text-sm mb-3 text-center">{error}</p>
        )}

        <input
          type="email"
          placeholder="Email"
          // className="w-full mb-3 p-2 border rounded"
          className="w-full mb-3 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-primary"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          // className="w-full mb-4 p-2 border rounded"
          className="w-full mb-3 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-primary"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Login
        </button>
      </form>
    </div>
  );
}
*/
