"use client";

import { useState } from "react";

export default function TestPhoneOTPPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const sendPhoneOTP = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/tinder/real/send-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, refreshToken }),
      });

      const data = await response.json();
      console.log("📱 Send phone response:", data);

      // Decode the response to see what Tinder says
      if (data.body?.hex) {
        console.log("📊 Response hex:", data.body.hex);
        console.log("📊 Response length:", data.body.length, "bytes");

        // Check if SMS was actually sent
        if (data.body.parsed) {
          console.log("📊 Parsed response:", data.body.parsed);

          // Look for sms_sent field or similar
          const responseStr = JSON.stringify(data.body.parsed);
          if (responseStr.includes("false") || responseStr.includes("sms_sent")) {
            console.warn("⚠️ SMS MAY NOT HAVE BEEN SENT! Check response.");
          }
        }
      }

      setResult(data);

      if (data.status === 200) {
        // Try to extract refresh token from response if available
        if (data.body?.parsed?.tokens) {
          const token = data.body.parsed.tokens.find((t: any) => t.token)?.token;
          if (token && !refreshToken) {
            setRefreshToken(token);
          }
        }

        // Also try to decode the response
        if (data.body?.hex) {
          const decodeResponse = await fetch("/api/tinder/real/decode", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ hex: data.body.hex }),
          });
          const decoded = await decodeResponse.json();
          console.log("Decoded response:", decoded);

          if (decoded.refresh_token && !refreshToken) {
            setRefreshToken(decoded.refresh_token);
          }
        }

        setStep("otp");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send phone OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyPhoneOTP = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/tinder/real/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp, refreshToken }),
      });

      const data = await response.json();
      console.log("Verify phone OTP response:", data);
      setResult(data);

      if (data.auth_token) {
        alert(`Success! Auth Token: ${data.auth_token}`);
      } else if (data.status === 200) {
        alert("Phone verified successfully!");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify phone OTP");
    } finally {
      setLoading(false);
    }
  };

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, "");

    // Limit to reasonable phone number length
    return digits.slice(0, 15);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-4 mb-6">
            <a
              href="/test-otp"
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              ← Back to Email Test
            </a>
            <h1 className="text-3xl font-bold text-gray-800">
              Tinder Phone OTP Test
            </h1>
          </div>

          {step === "phone" ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number (with country code)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                    +
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="254712345678"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Example: 254712345678 for Kenya, 1234567890 for US
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Refresh Token (REQUIRED - from email verification)
                </label>
                <textarea
                  value={refreshToken}
                  onChange={(e) => setRefreshToken(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent font-mono text-xs"
                  rows={3}
                  placeholder="YOU MUST VERIFY EMAIL FIRST AND PASTE THE REFRESH TOKEN HERE!"
                />
                <p className="mt-1 text-xs text-red-600 font-semibold">
                  ⚠️ IMPORTANT: You MUST verify email first at /test-otp and paste the refresh token here. Phone verification WILL NOT work without it!
                </p>
              </div>

              <button
                onClick={sendPhoneOTP}
                disabled={loading || !phone || !refreshToken}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? "Sending..." : !refreshToken ? "Need Refresh Token First!" : "Send Phone OTP"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                    +
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    disabled
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  OTP Code (6 digits)
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-2xl tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Refresh Token
                </label>
                <textarea
                  value={refreshToken}
                  onChange={(e) => setRefreshToken(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs"
                  rows={3}
                  placeholder="Paste refresh token here..."
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setStep("phone");
                    setOtp("");
                    setResult(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all"
                >
                  Back
                </button>
                <button
                  onClick={verifyPhoneOTP}
                  disabled={loading || !otp || otp.length !== 6}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? "Verifying..." : "Verify Phone OTP"}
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
                  {result.all_tokens && result.all_tokens.length > 0 && (
                    <div>
                      <strong>All Tokens Found:</strong>
                      {result.all_tokens.map((t: any, i: number) => (
                        <div key={i} className="mt-1 p-2 bg-blue-50 border border-blue-200 rounded font-mono text-xs break-all">
                          Field {t.field}: {t.token}
                        </div>
                      ))}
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
            <h4 className="font-semibold mb-2">📝 Testing Instructions:</h4>
            <ol className="list-decimal list-inside space-y-1">
              <li>Enter your phone number with country code (e.g., +254712345678)</li>
              <li>If you already verified email, paste the refresh token</li>
              <li>Click "Send Phone OTP" - check your phone for the SMS code</li>
              <li>Enter the 6-digit code you received via SMS</li>
              <li>Click "Verify Phone OTP" to complete authentication</li>
              <li>Check the browser console for detailed logs</li>
            </ol>

            <div className="mt-4 pt-4 border-t border-blue-200">
              <h4 className="font-semibold mb-2">🔄 Full Tinder Auth Flow:</h4>
              <p className="text-xs">
                Tinder's authentication typically requires:
              </p>
              <ol className="list-decimal list-inside text-xs space-y-1 mt-2">
                <li>Email verification (get refresh token)</li>
                <li>Phone verification (using refresh token from step 1)</li>
                <li>Both steps complete = Full authentication</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
