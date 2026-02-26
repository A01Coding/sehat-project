import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { Toaster } from "react-hot-toast"; // ✅ add this

// Pages
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import AppointmentDetails from "./pages/AppointmentDetails";

import PatientDashboard from "./pages/patient/PatientDashboard";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import DoctorProfile from "./pages/DoctorProfile";
import DoctorEditProfile from "./pages/doctor/DoctorEditProfile";
import AdminUsers from "./pages/admin/AdminUsers";
import { useAuth } from "./context/AuthContext";
import DoctorConsultationHistory from "./pages/doctor/ConsultationHistory";
import PatientConsultationHistory from "./pages/patient/ConsultationHistory";

function App() {
  const { user, token } = useAuth();
  return (
    <>
      {/* ✅ Add toaster ONCE */}
      <Toaster position="top-right" reverseOrder={false} />

      <Navbar />

      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Patient */}
        <Route
          path="/patient/dashboard"
          element={
            <ProtectedRoute role="patient">
              <PatientDashboard />
            </ProtectedRoute>
          }
        />

        {/* Doctor */}
        <Route
          path="/doctor/dashboard"
          element={
            <ProtectedRoute role="doctor">
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="admin">
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor/profile"
          element={
            <ProtectedRoute role="doctor">
              <DoctorEditProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/appointments/:id"
          element={<AppointmentDetails user={user} token={token} />}
        />

        <Route path="/doctors/:id" element={<DoctorProfile />} />

        <Route
          path="/doctor/consultations"
          element={
            <ProtectedRoute role="doctor">
              <DoctorConsultationHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/patient/consultations"
          element={
            <ProtectedRoute role="patient">
              <PatientConsultationHistory />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* ✅ Footer always at bottom */}
      <Footer />
    </>
  );
}

export default App;
