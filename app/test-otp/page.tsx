"use client";

import { useState } from "react";

export default function TestOTPPage() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [sessionIds, setSessionIds] = useState<any>(null);
  const [step, setStep] = useState<"email" | "otp" | "phone" | "phone-otp">("email");
  const [mode, setMode] = useState<"email" | "phone">("email");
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
        // Extract and store refresh token
        if (data.refresh_token) {
          setRefreshToken(data.refresh_token);
          console.log("✅ Refresh token extracted:", data.refresh_token.substring(0, 30) + "...");
        } else {
          console.warn("⚠️ No refresh token in response. Check console logs.");
          setError("⚠️ Refresh token not extracted. This might cause verification to fail.");
        }

        // Extract session JWT token (should be in tokens array)
        let sessionJWT = null;
        if (data.all_tokens && data.all_tokens.length > 0) {
          // Look for JWT token (has format: xxxxx.xxxxx.xxxxx)
          for (const tokenObj of data.all_tokens) {
            if (tokenObj.token && tokenObj.token.includes('.') && tokenObj.token.split('.').length === 3) {
              sessionJWT = tokenObj.token;
              console.log("✅ Session JWT extracted:", sessionJWT.substring(0, 30) + "...");
              break;
            }
          }
        }

        // Store session IDs for reuse
        if (data.session_ids) {
          setSessionIds({
            ...data.session_ids,
            sessionToken: sessionJWT, // Add JWT to session data
          });
          console.log("✅ Session IDs stored for verification:");
          console.log("   - appSessionId:", data.session_ids.appSessionId);
          console.log("   - persistentDeviceId:", data.session_ids.persistentDeviceId);
          console.log("   - funnelSessionId:", data.session_ids.funnelSessionId);
          if (sessionJWT) {
            console.log("   - sessionToken:", sessionJWT.substring(0, 30) + "...");
          }
        }

        setStep("otp");
      } else {
        setError(`Failed to send email. Status: ${data.status}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send email");
      console.error("Email send error:", err);
    } finally {
      setLoading(false);
    }
  };

  const sendPhoneOTP = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      if (!phone) {
        setError("❌ Phone number is required");
        setLoading(false);
        return;
      }

      console.log("📱 Sending phone OTP...");

      const payload: any = {
        phone,
      };

      // Add session data if available
      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;

        // CRITICAL: Pass the session token (JWT from email verification)
        if (sessionIds.sessionToken) {
          payload.sessionToken = sessionIds.sessionToken;
          console.log("✅ Session token included in request");
        }
      }

      // Add refresh token if we have it
      if (refreshToken) {
        payload.refreshToken = refreshToken;
      }

      // Add email if available
      if (email) {
        payload.email = email;
      }

      const response = await fetch("/api/tinder/real/send-phone-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("📱 Send phone OTP response:", data);
      setResult(data);

      if (data.success) {
        console.log("✅ Phone OTP sent successfully!");
        console.log("   Phone:", data.phone_number);
        console.log("   Expires in:", data.expires_in, "seconds");
        setStep("phone-otp");
      } else {
        setError(data.error || "Failed to send phone OTP");
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to send phone OTP";
      setError(errMsg);
      console.error("Send phone OTP error:", err);
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      if (!refreshToken) {
        setError("❌ Refresh token is missing. Did you complete the email step first?");
        setLoading(false);
        return;
      }

      const verifyPayload: any = {
        email,
        otp,
        refreshToken
      };

      // Add session IDs if available (CRITICAL for verification!)
      if (sessionIds) {
        verifyPayload.appSessionId = sessionIds.appSessionId;
        verifyPayload.persistentDeviceId = sessionIds.persistentDeviceId;
        verifyPayload.funnelSessionId = sessionIds.funnelSessionId;
        console.log("📤 Sending verification with stored session IDs");
      } else {
        console.warn("⚠️ No session IDs available - verification might fail");
      }

      const response = await fetch("/api/tinder/real/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(verifyPayload),
      });

      const data = await response.json();
      console.log("✅ Verify OTP response:", data);
      setResult(data);

      if (data.success && data.status === 200) {
        if (data.auth_token) {
          alert(`🎉 Success! Auth Token: ${data.auth_token}`);
          console.log("🎉 Authentication successful!");
        } else {
          alert("✅ Email verified successfully!");
        }
      } else if (data.error) {
        setError(`❌ Verification failed: ${data.error}`);
      } else {
        setError(`❌ Verification failed. Status: ${data.status}`);
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to verify OTP";
      setError(errMsg);
      console.error("OTP verify error:", err);
    } finally {
      setLoading(false);
    }
  };

  const verifyPhoneOTP = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      if (!refreshToken) {
        setError("❌ Refresh token is missing. Complete email verification first.");
        setLoading(false);
        return;
      }

      if (!otp) {
        setError("❌ OTP code is required");
        setLoading(false);
        return;
      }

      if (!phone) {
        setError("❌ Phone number is required");
        setLoading(false);
        return;
      }

      if (otp.length !== 6 || !/^\d+$/.test(otp)) {
        setError("❌ OTP must be exactly 6 digits");
        setLoading(false);
        return;
      }

      console.log("📱 Verifying phone OTP...");

      const payload: any = {
        otp,
        phone,
        refreshToken,
      };

      // Add session data if available
      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;
      }

      // Add email if available
      if (email) {
        payload.email = email;
      }

      const response = await fetch("/api/tinder/real/verify-phone-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("✅ Verify phone OTP response:", data);
      setResult(data);

      if (data.success && data.otp_validated) {
        console.log("🎉 Phone OTP verified successfully!");
        if (data.api_token) {
          console.log("🎉 API Token obtained:", data.api_token.substring(0, 30) + "...");
          alert(`🎉 SUCCESS!\n\nPhone: ${data.phone_number}\nOTP Verified ✅\n\nAPI Token obtained!`);
        } else {
          alert(`🎉 Phone verification successful!\nPhone: ${data.phone_number}`);
        }
      } else {
        setError(data.error || "Phone verification failed");
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to verify phone OTP";
      setError(errMsg);
      console.error("Phone OTP verify error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Tinder OTP Verification
          </h1>

          {/* Mode Selector */}
          <div className="mb-8 flex gap-4">
            <button
              onClick={() => {
                setMode("email");
                setStep("email");
                setEmail("");
                setPhone("");
                setOtp("");
                setRefreshToken("");
                setResult(null);
                setError("");
              }}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${mode === "email"
                ? "bg-pink-500 text-white shadow-lg"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
            >
              📧 Email Flow
            </button>
            <button
              onClick={() => {
                setMode("phone");
                setStep("phone");
                setEmail("");
                setPhone("");
                setOtp("");
                setRefreshToken("");
                setResult(null);
                setError("");
              }}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${mode === "phone"
                ? "bg-blue-500 text-white shadow-lg"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
            >
              📱 Phone Flow (Direct)
            </button>
          </div>

          {/* Email Flow */}
          {mode === "email" && (
            <>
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
            </>
          )}

          {/* Phone Flow (Direct - No Email Required) */}
          {mode === "phone" && (
            <>
              {step === "phone" ? (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                    <strong>✨ Direct Phone Verification</strong> - Skip email, verify with phone OTP only
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number (International Format)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                      placeholder="+1234567890 or 1234567890"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Examples: +1 (555) 123-4567, +44 20 7946 0958, +33 1 42 34 56 78
                    </p>
                  </div>

                  {refreshToken && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Refresh Token (Optional)
                      </label>
                      <textarea
                        value={refreshToken}
                        onChange={(e) => setRefreshToken(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs"
                        rows={2}
                        placeholder="From previous authentication"
                      />
                    </div>
                  )}

                  <button
                    onClick={sendPhoneOTP}
                    disabled={loading || !phone}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-lg font-semibold text-lg hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                  >
                    {loading ? "Sending Phone OTP..." : "Send Phone OTP"}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                    <strong>✨ Phone OTP Verification</strong> - Enter the code sent to your phone
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-3xl tracking-widest font-bold"
                      placeholder="000000"
                      maxLength={6}
                      autoFocus
                    />
                    <p className="mt-1 text-sm text-gray-600">
                      Check your phone for the 6-digit verification code
                    </p>
                  </div>

                  {refreshToken && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Refresh Token
                      </label>
                      <textarea
                        value={refreshToken}
                        onChange={(e) => setRefreshToken(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs"
                        rows={2}
                        placeholder="Refresh token"
                      />
                    </div>
                  )}

                  <div className="flex gap-4">
                    <button
                      onClick={() => {
                        setStep("phone");
                        setOtp("");
                        setResult(null);
                      }}
                      className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all"
                    >
                      ← Back
                    </button>
                    <button
                      onClick={verifyPhoneOTP}
                      disabled={loading || !otp || otp.length !== 6}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      {loading ? "Verifying..." : "Verify Phone OTP"}
                    </button>
                  </div>
                </div>
              )}
            </>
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
            <h4 className="font-semibold mb-2">📝 Step-by-Step Instructions:</h4>

            {mode === "email" && (
              <ol className="list-decimal list-inside space-y-1">
                <li>Enter your email address</li>
                <li>Click "Send Email OTP" - this triggers the Tinder login endpoint</li>
                <li>✅ Check browser console (F12) for:
                  <ul className="list-disc list-inside ml-4 mt-1">
                    <li><code className="bg-white px-1 rounded">✅ Refresh token extracted:</code></li>
                    <li><code className="bg-white px-1 rounded">✅ Session IDs stored for verification:</code></li>
                  </ul>
                </li>
                <li>Check your email inbox (check spam too!) for the 6-digit code</li>
                <li>Enter the 6-digit code you received</li>
                <li>The refresh token should auto-fill from step 2</li>
                <li>Click "Verify OTP" - this validates the code with Tinder</li>
                <li>✅ Check console for success message</li>
              </ol>
            )}

            {mode === "phone" && (
              <ol className="list-decimal list-inside space-y-1">
                <li>Enter your phone number (international format)</li>
                <li>Click "Send Phone OTP" - an OTP will be sent to your phone</li>
                <li>Check your phone for the 6-digit code (SMS or call)</li>
                <li>Enter the 6-digit code in the form</li>
                <li>Click "Verify Phone OTP" to authenticate</li>
                <li>🎉 Done! No email verification required!</li>
              </ol>
            )}

            <div className="mt-4 pt-4 border-t border-blue-200 space-y-2">
              <div>
                <p className="font-semibold mb-1">� Console Debugging (Press F12):</p>
                <p className="text-xs font-mono bg-white p-2 rounded">
                  Look for: "✅ Refresh token extracted:" <br />
                  If you see: "⚠️ No refresh token" → Token extraction failed <br />
                  If you see: "❌ Verification failed:" → Check the error message
                </p>
              </div>
              <div>
                <p className="font-semibold mb-1">⚠️ Common Issues:</p>
                <ul className="text-xs space-y-1">
                  <li>❌ "Refresh token is missing" → Run email step first</li>
                  <li>❌ "Invalid OTP format" → Must be exactly 6 digits</li>
                  <li>❌ Tinder error 401 → Wrong OTP or expired (10 min limit)</li>
                  <li>❌ Tinder error 403 → Device/session ID mismatch (should be auto-fixed)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
