"use client";

import { useState, useEffect } from "react";

type Step = "email" | "email-otp" | "captcha" | "phone-otp" | "success";

export default function TestOTPCompletePage() {
  // Email step
  const [email, setEmail] = useState("");

  // Email OTP step
  const [emailOtp, setEmailOtp] = useState("");

  // Phone/CAPTCHA step
  const [phone, setPhone] = useState("");
  const [captchaJWT, setCaptchaJWT] = useState("");
  const [captchaPublicKey, setCaptchaPublicKey] = useState("");
  const [solvedCaptchaToken, setSolvedCaptchaToken] = useState("");

  // Phone OTP step
  const [phoneOtp, setPhoneOtp] = useState("");

  // State management
  const [refreshToken, setRefreshToken] = useState("");
  const [sessionIds, setSessionIds] = useState<any>(null);
  const [step, setStep] = useState<Step>("email");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  // Countdown timer for resend
  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [resendTimer]);

  // ============================================
  // Step 1: Send Email OTP
  // ============================================
  const sendEmailOTP = async () => {
    if (!email) {
      setError("❌ Email required");
      return;
    }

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
      console.log("📧 Email OTP sent:", data);
      setResult(data);

      if (data.status === 200 && data.refresh_token) {
        setRefreshToken(data.refresh_token);
        setSessionIds(data.session_ids);
        console.log("✅ Refresh token stored");
        console.log("✅ Session IDs stored");
        setStep("email-otp");
      } else {
        setError(`Failed: ${data.error || "Unknown error"}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error sending email OTP");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Step 2: Verify Email OTP
  // ============================================
  const verifyEmailOTP = async () => {
    if (!emailOtp || emailOtp.length !== 6) {
      setError("❌ OTP must be 6 digits");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload: any = {
        email,
        otp: emailOtp,
        refreshToken,
      };

      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;
      }

      const response = await fetch("/api/tinder/real/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("✅ Email OTP verified:", data);
      setResult(data);

      if (data.success && data.status === 200) {
        console.log("✅ Email verification successful!");
        setStep("captcha");
      } else {
        setError(`Failed: ${data.error || "Verification failed"}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error verifying email OTP");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Step 3: Request Phone OTP (may trigger CAPTCHA)
  // ============================================
  const requestPhoneOTP = async () => {
    if (!phone) {
      setError("❌ Phone number required");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload: any = {
        phone,
        refreshToken,
        email,
      };

      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;
      }

      console.log("🔍 Sending payload:", {
        phone,
        hasRefreshToken: !!refreshToken,
        refreshTokenPreview: refreshToken?.substring(0, 30) + "...",
        hasSessionIds: !!sessionIds
      });

      const response = await fetch("/api/tinder/real/send-phone-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("📱 Phone OTP response:", data);
      setResult(data);

      if (data.success) {
        console.log("✅ Phone OTP sent successfully!");
        setResendTimer(60); // 60 second cooldown
        setStep("phone-otp");
      } else {
        setError(`Failed: ${data.error || data.details || "Unknown error"}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error requesting phone OTP");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Step 3B: Submit Solved CAPTCHA
  // ============================================
  const submitCaptcha = async () => {
    if (!solvedCaptchaToken) {
      setError("❌ Solved CAPTCHA token required");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload: any = {
        captchaJWT,
        captchaPublicKey,
        solvedToken: solvedCaptchaToken,
        refreshToken,
        phone,
        email,
      };

      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;
      }

      const response = await fetch("/api/tinder/real/submit-captcha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("✅ CAPTCHA submitted:", data);
      setResult(data);

      if (data.success && data.hasPhone) {
        console.log("✅ CAPTCHA solved! Ready for phone OTP.");
        setStep("phone-otp");
        setError("");
      } else if (data.hasCaptcha) {
        setError("❌ CAPTCHA solve failed or new challenge issued. Try again.");
      } else {
        setError(`Failed: ${data.message || "Unknown error"}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting CAPTCHA");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Step 4: Verify Phone OTP
  // ============================================
  const verifyPhoneOTP = async () => {
    if (!phoneOtp || phoneOtp.length !== 6) {
      setError("❌ Phone OTP must be 6 digits");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload: any = {
        otp: phoneOtp,
        phone,
        refreshToken,
        email,
      };

      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;
      }

      const response = await fetch("/api/tinder/real/verify-phone-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("✅ Phone OTP verified:", data);
      setResult(data);

      if (data.success && (data.otp_validated || data.auth_token)) {
        console.log("🎉 PHONE VERIFICATION SUCCESSFUL!");
        setStep("success");
        alert(`🎉 SUCCESS!\n\nEmail: ${email}\nPhone: ${phone}\nAuthenticated! ✅`);
      } else {
        setError(`Failed: ${data.error || "Verification failed"}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error verifying phone OTP");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🔐 Tinder Full Auth Flow
          </h1>
          <p className="text-gray-600 mb-6">
            Email → Email OTP → [CAPTCHA] → Phone OTP → Authenticated
          </p>

          {/* Progress indicator */}
          <div className="mb-8 flex gap-2">
            {(
              [
                { key: "email", label: "Email" },
                { key: "email-otp", label: "Email OTP" },
                { key: "captcha", label: "CAPTCHA" },
                { key: "phone-otp", label: "Phone OTP" },
                { key: "success", label: "Success" },
              ] as const
            ).map((s) => (
              <div
                key={s.key}
                className={`flex-1 py-2 px-2 rounded text-center text-sm font-semibold transition-all ${(
                  ["email", "email-otp", "captcha", "phone-otp", "success"] as const
                ).indexOf(step) >=
                  (
                    [
                      "email",
                      "email-otp",
                      "captcha",
                      "phone-otp",
                      "success",
                    ] as const
                  ).indexOf(s.key)
                  ? "bg-green-500 text-white"
                  : "bg-gray-200 text-gray-700"
                  }`}
              >
                {s.label}
              </div>
            ))}
          </div>

          {/* Step 1: Email */}
          {step === "email" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800">📧 Step 1: Email Address</h2>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
              />
              <button
                onClick={sendEmailOTP}
                disabled={loading || !email}
                className="w-full bg-pink-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send Email OTP"}
              </button>
            </div>
          )}

          {/* Step 2: Email OTP */}
          {step === "email-otp" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800">📧 Step 2: Verify Email OTP</h2>
              <p className="text-gray-600">Check your email for the 6-digit code</p>
              <input
                type="text"
                value={emailOtp}
                onChange={(e) =>
                  setEmailOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                maxLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-center text-3xl tracking-widest font-bold"
              />
              <button
                onClick={verifyEmailOTP}
                disabled={loading || emailOtp.length !== 6}
                className="w-full bg-pink-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify Email OTP"}
              </button>
            </div>
          )}

          {/* Step 3: Phone or CAPTCHA */}
          {step === "captcha" && !captchaJWT && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800">📱 Step 3: Phone Number</h2>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                <strong>💡 Important:</strong>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Use international format with country code</li>
                  <li>Example: <code className="bg-white px-1 rounded">+254716957179</code></li>
                  <li>Make sure the number can receive SMS</li>
                </ul>
              </div>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+254716957179"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg"
              />
              <button
                onClick={requestPhoneOTP}
                disabled={loading || !phone}
                className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
              >
                {loading ? "Requesting..." : "Request Phone OTP"}
              </button>
            </div>
          )}

          {/* Step 3B: CAPTCHA Challenge */}
          {step === "captcha" && captchaJWT && (
            <div className="space-y-4 bg-red-50 p-4 rounded-lg border-2 border-red-200">
              <h2 className="text-xl font-bold text-red-800">🚨 Step 3B: CAPTCHA Challenge</h2>
              <p className="text-red-700">
                Tinder requires CAPTCHA verification. Use a solver service:
              </p>
              <div className="bg-white p-3 rounded space-y-2 text-sm">
                <p>
                  <strong>Public Key (pk):</strong> {captchaPublicKey}
                </p>
                <p>
                  <strong>Challenge:</strong> {captchaJWT.substring(0, 50)}...
                </p>
                <p className="text-blue-600">
                  Use 2Captcha, CapSolver, or similar to solve Arkose Labs FunCaptcha
                  with the public key above
                </p>
              </div>
              <textarea
                value={solvedCaptchaToken}
                onChange={(e) => setSolvedCaptchaToken(e.target.value)}
                placeholder="Paste the solved token here..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg h-20"
              />
              <button
                onClick={submitCaptcha}
                disabled={loading || !solvedCaptchaToken}
                className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit CAPTCHA"}
              </button>
            </div>
          )}

          {/* Step 4: Phone OTP */}
          {step === "phone-otp" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800">📱 Step 4: Verify Phone OTP</h2>
              <p className="text-gray-600">Check your phone ({phone}) for the 6-digit code</p>

              {/* Alert if SMS not received */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
                <strong>📵 SMS not received?</strong>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Wait 1-2 minutes (SMS can be delayed)</li>
                  <li>Check your spam/blocked messages</li>
                  <li>Verify your phone number is correct: {phone}</li>
                  <li>Some carriers block automated SMS</li>
                </ul>
              </div>

              <input
                type="text"
                value={phoneOtp}
                onChange={(e) =>
                  setPhoneOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                maxLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-center text-3xl tracking-widest font-bold"
              />

              <div className="flex gap-3">
                <button
                  onClick={verifyPhoneOTP}
                  disabled={loading || phoneOtp.length !== 6}
                  className="flex-1 bg-blue-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
                >
                  {loading ? "Verifying..." : "Verify Phone OTP"}
                </button>

                <button
                  onClick={() => {
                    setPhoneOtp("");
                    setStep("captcha");
                    setError("");
                  }}
                  className="px-6 bg-gray-500 text-white py-3 rounded-lg font-semibold hover:bg-gray-600"
                >
                  ← Back
                </button>
              </div>

              {/* Resend Code Button */}
              <button
                onClick={requestPhoneOTP}
                disabled={loading || resendTimer > 0}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50 hover:bg-orange-600"
              >
                {loading ? "Resending..." : resendTimer > 0 ? `Wait ${resendTimer}s to resend` : "🔄 Resend OTP Code"}
              </button>
            </div>
          )}

          {/* Success */}
          {step === "success" && (
            <div className="space-y-4 bg-green-50 p-6 rounded-lg border-2 border-green-200 text-center">
              <h2 className="text-3xl font-bold text-green-700">🎉 SUCCESS!</h2>
              <p className="text-green-700">
                You have successfully authenticated with Tinder!
              </p>
              <p className="text-green-600">
                Email: {email}
                <br />
                Phone: {phone}
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {/* Result */}
          {result && (
            <details className="mt-6 bg-gray-50 p-4 rounded-lg">
              <summary className="cursor-pointer font-semibold">
                Response Details
              </summary>
              <pre className="mt-2 text-xs overflow-auto max-h-96 bg-gray-900 text-green-400 p-4 rounded">
                {JSON.stringify(result, null, 2)}
              </pre>
            </details>
          )}

          {/* Instructions */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
            <strong>📝 Instructions:</strong>
            <ol className="list-decimal list-inside mt-2 space-y-1">
              <li>Enter email → Send OTP</li>
              <li>Check email for code → Verify</li>
              <li>Enter phone number → Request OTP</li>
              <li>
                If CAPTCHA appears: Use solver service to get token → Submit
              </li>
              <li>Check phone for code → Verify</li>
              <li>🎉 Done!</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
