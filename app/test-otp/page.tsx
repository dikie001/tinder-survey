"use client";

import { useState } from "react";

export default function TestOTPPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const sendEmail = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/tinder/real/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      console.log("📧 Send email response:", data);
      setResult(data);

      if (data.status === 200) {
        // Try to extract refresh token from response
        if (data.refresh_token) {
          setRefreshToken(data.refresh_token);
          console.log("✅ Refresh token extracted:", data.refresh_token);
        }
        setStep("otp");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/tinder/real/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, refreshToken }),
      });

      const data = await response.json();
      console.log("✅ Verify OTP response:", data);
      setResult(data);

      if (data.auth_token) {
        alert(`🎉 Success! Auth Token: ${data.auth_token}`);
      } else if (data.status === 200) {
        alert("✅ Email verified successfully!");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Tinder Email OTP Verification
          </h1>

          {step === "email" ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-lg"
                  placeholder="your.email@example.com"
                />
              </div>

              <button
                onClick={sendEmail}
                disabled={loading || !email}
                className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white py-4 rounded-lg font-semibold text-lg hover:from-pink-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
              >
                {loading ? "Sending Email..." : "Send Email OTP"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  OTP Code (6 digits)
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-center text-3xl tracking-widest font-bold"
                  placeholder="000000"
                  maxLength={6}
                  autoFocus
                />
                <p className="mt-1 text-sm text-gray-600">
                  Check your email for the 6-digit verification code
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Refresh Token
                </label>
                <textarea
                  value={refreshToken}
                  onChange={(e) => setRefreshToken(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent font-mono text-xs"
                  rows={3}
                  placeholder="Refresh token (auto-filled from email response)"
                />
                <p className="mt-1 text-xs text-gray-500">
                  This should be auto-filled. If not, check the console for the token.
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                    setResult(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all"
                >
                  ← Back
                </button>
                <button
                  onClick={verifyOTP}
                  disabled={loading || !otp || otp.length !== 6 || !refreshToken}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-red-500 text-white py-3 rounded-lg font-semibold hover:from-pink-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              <strong>Error:</strong> {error}
            </div>
          )}

          {result && (
            <div className="mt-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-2">Response:</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <strong>Status:</strong> {result.status} {result.statusText}
                  </div>
                  {result.success !== undefined && (
                    <div>
                      <strong>Success:</strong>{" "}
                      <span className={result.success ? "text-green-600" : "text-red-600"}>
                        {result.success ? "✓ Yes" : "✗ No"}
                      </span>
                    </div>
                  )}
                  {result.auth_token && (
                    <div>
                      <strong>Auth Token:</strong>
                      <div className="mt-1 p-2 bg-green-50 border border-green-200 rounded font-mono text-xs break-all">
                        {result.auth_token}
                      </div>
                    </div>
                  )}
                  {result.refresh_token && (
                    <div>
                      <strong>Refresh Token:</strong>
                      <div className="mt-1 p-2 bg-blue-50 border border-blue-200 rounded font-mono text-xs break-all">
                        {result.refresh_token}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <details className="bg-gray-50 rounded-lg p-4">
                <summary className="font-semibold text-gray-800 cursor-pointer">
                  Full Response Details
                </summary>
                <pre className="mt-2 text-xs overflow-auto max-h-96 bg-gray-900 text-green-400 p-4 rounded">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
            <h4 className="font-semibold mb-2">📝 Instructions:</h4>
            <ol className="list-decimal list-inside space-y-1">
              <li>Enter your email address</li>
              <li>Click "Send Email OTP" - check your email for the code</li>
              <li>Enter the 6-digit code you received</li>
              <li>The refresh token should auto-fill</li>
              <li>Click "Verify OTP" to complete email verification</li>
              <li>Check browser console for detailed logs</li>
            </ol>

            <div className="mt-4 pt-4 border-t border-blue-200">
              <p className="font-semibold mb-1">🔗 Next Step:</p>
              <p className="text-xs">
                After email verification succeeds, copy the refresh token and go to{" "}
                <a href="/test-phone" className="underline font-semibold">/test-phone</a>{" "}
                to verify your phone number.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
