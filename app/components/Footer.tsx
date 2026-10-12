export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 text-xs md:text-sm py-10 md:py-12 mt-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-10">
          <div>
            <h3 className="text-white font-bold mb-3 text-sm">About Tinder</h3>
            <ul className="space-y-2.5">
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
              <li>
                <a href="#" className="hover:text-white transition">
                  Press
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-bold mb-3 text-sm">Support</h3>
            <ul className="space-y-2.5">
              <li>
                <a href="#" className="hover:text-white transition">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Report Issues
                </a>
              </li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-white font-bold mb-3 text-sm">Legal</h3>
            <ul className="space-y-2.5">
              <li>
                <a href="#" className="hover:text-white transition">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <h3 className="text-white font-bold mb-3 text-sm">Follow Us</h3>
            <ul className="space-y-2.5">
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
              <li>
                <a href="#" className="hover:text-white transition">
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-8">
          <div className="text-center">
            <p className="text-gray-500 text-xs md:text-sm mb-2">
              © {new Date().getFullYear()} Tinder. All rights reserved.
            </p>
            <p className="text-gray-600 text-xs md:text-sm">
              Your responses are anonymous and will be used only to improve your Tinder experience.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
