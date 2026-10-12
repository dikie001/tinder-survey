export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 text-xs py-6 mt-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div>
            <h3 className="text-white font-semibold mb-2 text-xs">About</h3>
            <ul className="space-y-1.5">
              <li>
                <a href="#" className="hover:text-white transition">
                  Who We Are
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Careers
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-2 text-xs">Support</h3>
            <ul className="space-y-1.5">
              <li>
                <a href="#" className="hover:text-white transition">
                  Help
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-2 text-xs">Legal</h3>
            <ul className="space-y-1.5">
              <li>
                <a href="#" className="hover:text-white transition">
                  Privacy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Terms
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-2 text-xs">Follow</h3>
            <ul className="space-y-1.5">
              <li>
                <a href="#" className="hover:text-white transition">
                  Instagram
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Twitter
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-4 text-center">
          <p className="text-gray-500 text-xs">
            © {new Date().getFullYear()} Tinder. Your responses are anonymous.
          </p>
        </div>
      </div>
    </footer>
  );
}
