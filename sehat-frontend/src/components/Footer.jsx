export default function Footer() {
  return (
    <footer className="border-t bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-6 text-center text-sm text-gray-600 space-y-2">
        {/* Platform Info */}
        <p>
          <strong className="text-gray-800">Sehat</strong> — Online Medical
          Consultation Platform
        </p>

        {/* Contact */}
        <p>Contact: support@sehat.com</p>

        {/* Academic Note */}
        <p>This platform is developed as a final-year university project.</p>

        {/* Links */}
        <div className="flex justify-center gap-6 pt-2">
          <span className="cursor-pointer hover:text-gray-800">
            Privacy Policy
          </span>
          <span className="cursor-pointer hover:text-gray-800">
            Terms of Service
          </span>
        </div>
      </div>
    </footer>
  );
}
