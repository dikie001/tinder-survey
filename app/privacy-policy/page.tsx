"use client";

import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              {/* Tinder Flame Logo */}
              <svg
                width="36"
                height="36"
                viewBox="0 0 512 512"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="flex-shrink-0"
              >
                <path
                  d="M256 50C256 50 190 200 190 330C190 420 215 480 256 480C297 480 322 420 322 330C322 200 256 50 256 50Z"
                  fill="#FF5E7E"
                />
                <path
                  d="M320 200C320 120 360 50 420 50C480 50 520 120 520 200C520 300 480 420 420 460C360 500 330 500 320 460C310 420 320 300 320 200Z"
                  fill="#FF5E7E"
                />
                <path
                  d="M192 200C192 120 152 50 92 50C32 50 -8 120 -8 200C-8 300 32 420 92 460C152 500 182 500 192 460C202 420 192 300 192 200Z"
                  fill="#FF5E7E"
                />
              </svg>
              <h1 className="text-2xl font-bold text-gray-900">tinder</h1>
            </Link>
            <Link
              href="/"
              className="text-gray-600 hover:text-gray-900 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Back
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl shadow-lg p-8 md:p-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
          <p className="text-gray-500 mb-8">Last updated: October 17, 2026</p>

          <div className="space-y-8 text-gray-700 leading-relaxed">
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Introduction</h2>
              <p>
                Tinder ("we," "us," "our," or "Company") is committed to protecting your privacy. This Privacy
                Policy explains how we collect, use, disclose, and otherwise process personal information in connection
                with our survey and related services.
              </p>
            </section>

            {/* Information We Collect */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Information We Collect</h2>
              <p className="mb-4">We may collect the following types of information:</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>
                  <strong>Survey Responses:</strong> Your answers to survey questions about your Tinder experience
                </li>
                <li>
                  <strong>Contact Information:</strong> Email address and phone number for verification and reward
                  delivery
                </li>
                <li>
                  <strong>Device Information:</strong> IP address, browser type, and operating system
                </li>
                <li>
                  <strong>Usage Data:</strong> How you interact with our survey platform
                </li>
              </ul>
            </section>

            {/* How We Use Your Information */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. How We Use Your Information</h2>
              <p className="mb-4">We use the collected information for:</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Processing and analyzing survey responses</li>
                <li>Delivering your reward (Tinder Gold or cash)</li>
                <li>Verifying your identity</li>
                <li>Improving our survey and services</li>
                <li>Complying with legal obligations</li>
              </ul>
            </section>

            {/* Data Protection */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Data Protection</h2>
              <p>
                We implement appropriate technical and organizational measures to protect your personal information
                against unauthorized access, alteration, disclosure, or destruction. All data is encrypted during
                transmission and storage using industry-standard security protocols.
              </p>
            </section>

            {/* Data Sharing */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Data Sharing</h2>
              <p>
                We do not share, sell, or rent your personal information to third parties. Your data is used solely
                for survey purposes and may only be shared with trusted service providers who assist us in delivering
                rewards or maintaining our platform, and only under strict confidentiality agreements.
              </p>
            </section>

            {/* Your Rights */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Your Rights</h2>
              <p className="mb-4">Depending on your location, you may have the right to:</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Access your personal information</li>
                <li>Correct inaccurate data</li>
                <li>Delete your information</li>
                <li>Opt-out of certain processing</li>
                <li>Request a copy of your data</li>
              </ul>
            </section>

            {/* Cookies */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Cookies and Tracking</h2>
              <p>
                We use cookies and similar tracking technologies to enhance your experience. You can control cookie
                preferences through your browser settings. Some features may not work properly if cookies are disabled.
              </p>
            </section>

            {/* Retention */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Data Retention</h2>
              <p>
                We retain your personal information for as long as necessary to fulfill the purposes outlined in this
                policy, unless a longer retention period is required by law. Survey data is typically retained for up
                to 2 years.
              </p>
            </section>

            {/* Contact Us */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Contact Us</h2>
              <p>
                If you have questions about this Privacy Policy or our privacy practices, please contact us at:
              </p>
              <p className="mt-4">
                <strong>Email:</strong> privacy@tinder.com
                <br />
                <strong>Address:</strong> Tinder, Inc., Dallas, TX, USA
              </p>
            </section>

            {/* Changes to Policy */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. Changes will be effective immediately upon
                posting. Your continued use of our services indicates your acceptance of the updated policy.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 text-center text-sm text-gray-600">
          <p>
            © 2026 Tinder.{" "}
            <Link href="/privacy-policy" className="text-tinder-primary hover:text-pink-700 font-medium">
              Privacy Policy
            </Link>{" "}
            •{" "}
            <Link href="/terms" className="text-tinder-primary hover:text-pink-700 font-medium">
              Terms
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
