"use client";

import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              {/* Tinder Flame Logo */}
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="flex-shrink-0"
              >
                <path
                  d="M12 2C12 2 6 10 6 16C6 20.4 8.2 24 12 24C15.8 24 18 20.4 18 16C18 10 12 2 12 2Z"
                  fill="#FF5E78"
                />
                <path
                  d="M16 10C16 6.5 17.5 3 20 3C22.5 3 24 6.5 24 10C24 14.5 22 19 20 21C18 23 17 23 16 21C15 19 16 14.5 16 10Z"
                  fill="#FF5E78"
                  opacity="0.9"
                />
                <path
                  d="M8 10C8 6.5 6.5 3 4 3C1.5 3 0 6.5 0 10C0 14.5 2 19 4 21C6 23 7 23 8 21C9 19 8 14.5 8 10Z"
                  fill="#FF5E78"
                  opacity="0.9"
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
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">Terms & Conditions</h1>
          <p className="text-gray-500 mb-8">Last updated: October 17, 2026</p>

          <div className="space-y-8 text-gray-700 leading-relaxed">
            {/* Agreement */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Agreement to Terms</h2>
              <p>
                By accessing and using this Tinder survey ("Service"), you accept and agree to be bound by the terms
                and provision of this agreement. If you do not agree to abide by the above, please do not use this
                service.
              </p>
            </section>

            {/* Eligibility */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Eligibility</h2>
              <p>
                To participate in this survey, you must: (a) be at least 18 years old; (b) have a valid email address
                or phone number; (c) be a current or former Tinder user; (d) not have participated in this survey
                before; and (e) comply with all applicable laws and regulations.
              </p>
            </section>

            {/* Survey Participation */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Survey Participation</h2>
              <p className="mb-4">When participating in the survey, you agree to:</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Provide truthful and accurate information</li>
                <li>Not submit false, misleading, or defamatory responses</li>
                <li>Not share survey links or information with unauthorized parties</li>
                <li>Complete all required fields</li>
                <li>Verify your identity as requested</li>
              </ul>
            </section>

            {/* Rewards */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Rewards</h2>
              <p className="mb-4">
                Upon successful completion and verification, you will receive one of the following rewards:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>
                  <strong>Tinder Gold Subscription:</strong> One month of Tinder Gold subscription access
                </li>
                <li>
                  <strong>Cash Reward:</strong> $29 USD (or equivalent in your local currency)
                </li>
              </ul>
              <p className="mt-4">
                Rewards are non-transferable and have no cash value. Delivery may take 5-10 business days. Tinder
                reserves the right to cancel rewards for fraudulent activity.
              </p>
            </section>

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Limitation of Liability</h2>
              <p>
                In no event shall Tinder be liable for any indirect, incidental, special, consequential, or punitive
                damages resulting from your use of or inability to use the Service, even if we have been advised of
                the possibility of such damages.
              </p>
            </section>

            {/* Intellectual Property */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Intellectual Property Rights</h2>
              <p>
                All content on this survey platform, including text, graphics, logos, and software, is the property of
                Tinder or its content suppliers and is protected by international copyright laws. You may not
                reproduce, distribute, or transmit any content without our prior written permission.
              </p>
            </section>

            {/* User Conduct */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. User Conduct</h2>
              <p className="mb-4">You agree not to:</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Violate any applicable laws or regulations</li>
                <li>Harass, abuse, or intimidate other users</li>
                <li>Submit fraudulent information or responses</li>
                <li>Attempt to access unauthorized areas of the platform</li>
                <li>Interfere with the proper functioning of the Service</li>
              </ul>
            </section>

            {/* Termination */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Termination</h2>
              <p>
                Tinder reserves the right to terminate your access to the Service at any time, without notice, if you
                violate these Terms & Conditions or engage in fraudulent activity. Upon termination, all rewards and
                benefits may be forfeited.
              </p>
            </section>

            {/* Disclaimer */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Disclaimer</h2>
              <p>
                The Service is provided "as is" without warranty of any kind. Tinder disclaims all warranties, express
                or implied, including warranties of merchantability and fitness for a particular purpose.
              </p>
            </section>

            {/* Dispute Resolution */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Dispute Resolution</h2>
              <p>
                Any disputes arising from these Terms & Conditions shall be governed by and construed in accordance with
                the laws of the State of Texas, USA, without regard to its conflict of law provisions. Both parties
                agree to submit to the exclusive jurisdiction of the courts located in Dallas, Texas.
              </p>
            </section>

            {/* Modifications */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Modifications to Terms</h2>
              <p>
                Tinder reserves the right to modify these Terms & Conditions at any time. Changes become effective
                immediately upon posting. Your continued use of the Service constitutes acceptance of the modified
                terms.
              </p>
            </section>

            {/* Contact */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Contact Information</h2>
              <p>
                For questions about these Terms & Conditions, please contact us at:
              </p>
              <p className="mt-4">
                <strong>Email:</strong> legal@tinder.com
                <br />
                <strong>Address:</strong> Tinder, Inc., Dallas, TX, USA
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
