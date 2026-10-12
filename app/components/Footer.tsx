export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-12 py-8">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center">
          <p className="text-gray-600 text-sm">
            © 2026 Tinder.{" "}
            <a href="#" className="text-pink-600 hover:text-pink-700 font-medium">
              Privacy Policy
            </a>
            {" "} • {" "}
            <a href="#" className="text-pink-600 hover:text-pink-700 font-medium">
              Terms
            </a>
          </p>
          <p className="text-gray-500 text-xs mt-3">
            This is an official Tinder survey. Your data is secure and will not be shared.
          </p>
        </div>
      </div>
    </footer>
  );
}
