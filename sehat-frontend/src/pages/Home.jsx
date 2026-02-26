import { Link } from "react-router-dom";

export default function Home() {
  return (
    <>
      {/* HERO SECTION */}
      <section className="w-full bg-white">
        <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col items-center text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-semibold text-gray-900">
            Book Medical Appointments and Consult Doctors Online
          </h1>

          <p className="max-w-2xl text-gray-600 text-lg">
            Sehat is a secure medical platform that connects patients with
            qualified doctors for online appointments, consultations, and
            follow-up care.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link
              to="/doctors"
              className="px-6 py-3 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
            >
              Book an Appointment
            </Link>

            <Link
              to="/login"
              className="px-6 py-3 rounded-md border border-blue-600 text-blue-600 font-medium hover:bg-blue-50 transition"
            >
              Doctor Login
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="w-full bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-semibold text-center text-gray-900 mb-12">
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-3">
              <h3 className="text-xl font-medium text-gray-900">
                1. Create an Account
              </h3>
              <p className="text-gray-600">
                Register as a patient or doctor in a few minutes.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl font-medium text-gray-900">
                2. Book an Appointment
              </h3>
              <p className="text-gray-600">
                Choose a doctor and select a suitable time.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl font-medium text-gray-900">
                3. Consult Online
              </h3>
              <p className="text-gray-600">
                Chat, call, or video consult securely from anywhere.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KEY FEATURES */}
      <section className="w-full bg-white">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-semibold text-center text-gray-900 mb-12">
            Key Features
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <h3 className="text-xl font-medium text-gray-900">
                Secure Authentication
              </h3>
              <p className="text-gray-600">
                User accounts are protected with secure login and role-based
                access.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-medium text-gray-900">
                Verified Doctors
              </h3>
              <p className="text-gray-600">
                Patients can consult with qualified and verified medical
                professionals.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-medium text-gray-900">
                Appointment Management
              </h3>
              <p className="text-gray-600">
                Book, accept, and manage appointments easily.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-medium text-gray-900">
                Online Consultation
              </h3>
              <p className="text-gray-600">
                Chat, audio, and video consultations in a secure environment.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-medium text-gray-900">
                Email Notifications
              </h3>
              <p className="text-gray-600">
                Receive booking confirmations and appointment reminders.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-medium text-gray-900">
                Data Privacy
              </h3>
              <p className="text-gray-600">
                Patient and doctor data is handled securely and responsibly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST & SECURITY */}
      <section className="w-full bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-semibold text-center text-gray-900 mb-10">
            Trusted & Secure Healthcare Platform
          </h2>

          <ul className="space-y-6">
            <li className="pl-4 border-l-4 border-blue-600">
              <strong className="text-lg text-gray-900">
                Verified Doctor Profiles
              </strong>
              <p className="text-gray-600 mt-1">
                All doctors register with professional information and are
                reviewed by the system administrator.
              </p>
            </li>

            <li className="pl-4 border-l-4 border-blue-600">
              <strong className="text-lg text-gray-900">
                Secure Communication
              </strong>
              <p className="text-gray-600 mt-1">
                All consultations are conducted through secure and private
                communication channels.
              </p>
            </li>

            <li className="pl-4 border-l-4 border-blue-600">
              <strong className="text-lg text-gray-900">Privacy First</strong>
              <p className="text-gray-600 mt-1">
                Patient information is handled carefully and is never shared
                without authorization.
              </p>
            </li>

            <li className="pl-4 border-l-4 border-blue-600">
              <strong className="text-lg text-gray-900">
                Built with Best Practices
              </strong>
              <p className="text-gray-600 mt-1">
                The system follows modern web security and healthcare platform
                principles.
              </p>
            </li>
          </ul>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="w-full bg-blue-50">
        <div className="max-w-6xl mx-auto px-6 py-16 text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Your health, one click away.
          </h2>

          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
            <Link
              to="/doctors"
              className="px-6 py-3 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
            >
              Find a Doctor
            </Link>

            <Link
              to="/register"
              className="px-6 py-3 rounded-md border border-blue-600 text-blue-600 font-medium hover:bg-blue-100 transition"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
