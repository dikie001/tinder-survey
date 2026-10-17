"use client";

import Link from "next/link";

export default function HelpPage() {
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
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-8">Help Center</h1>

          <div className="space-y-8">
            {/* FAQ Section */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>

              <div className="space-y-6">
                {/* Q1 */}
                <div className="border-l-4 border-tinder-primary pl-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">What is this survey about?</h3>
                  <p className="text-gray-600">
                    This is an official Tinder survey designed to gather feedback from real users about their
                    experiences on the platform. Your honest responses help Tinder improve and create better
                    features for all users.
                  </p>
                </div>

                {/* Q2 */}
                <div className="border-l-4 border-tinder-primary pl-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">How long does the survey take?</h3>
                  <p className="text-gray-600">
                    The survey typically takes 5-10 minutes to complete. We've designed it to be quick and
                    straightforward while collecting meaningful insights.
                  </p>
                </div>

                {/* Q3 */}
                <div className="border-l-4 border-tinder-primary pl-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">What happens after I complete the survey?</h3>
                  <p className="text-gray-600">
                    After completing the survey and verifying your identity through email or phone, you'll receive
                    your chosen reward: either Tinder Gold subscription or $29 cash. You'll receive details via
                    email.
                  </p>
                </div>

                {/* Q4 */}
                <div className="border-l-4 border-tinder-primary pl-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Is my data secure?</h3>
                  <p className="text-gray-600">
                    Yes, absolutely. Your data is protected with industry-standard encryption and security
                    protocols. We only use your information for survey purposes and will never share it with third
                    parties. See our Privacy Policy for more details.
                  </p>
                </div>

                {/* Q5 */}
                <div className="border-l-4 border-tinder-primary pl-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Can I edit my responses?</h3>
                  <p className="text-gray-600">
                    You can review and edit your responses before submitting the survey. Once submitted, responses
                    cannot be modified. If you have concerns, please contact our support team.
                  </p>
                </div>

                {/* Q6 */}
                <div className="border-l-4 border-tinder-primary pl-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">What payment methods do you accept?</h3>
                  <p className="text-gray-600">
                    Cash rewards are typically processed through digital payment methods like PayPal, bank transfer,
                    or other platforms depending on your location. Tinder Gold is credited directly to your account.
                  </p>
                </div>
              </div>
            </section>

            {/* Contact Section */}
            <section className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl p-8 border-2 border-pink-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Need More Help?</h2>
              <p className="text-gray-600 mb-6">
                If you couldn't find the answer to your question, our support team is here to help.
              </p>
              <a
                href="mailto:support@tinder.com"
                className="inline-block bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-3 px-8 rounded-full transition-all shadow-lg hover:shadow-xl"
              >
                Contact Support
              </a>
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
