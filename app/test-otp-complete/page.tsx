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

      // Check if CAPTCHA is required
      if (data.requiresCaptcha && data.captcha) {
        console.log("🚨 CAPTCHA challenge detected!");
        setCaptchaJWT(data.captcha.jwt);
        setCaptchaPublicKey(data.captcha.publicKey);
        setError("");
        // Stay on captcha step but show CAPTCHA challenge
        alert("⚠️ CAPTCHA Required!\n\nTinder is requesting CAPTCHA verification before sending the SMS.\n\nYou'll need to solve it using a CAPTCHA solver service.");
      } else if (data.success) {
        console.log("✅ Phone OTP sent successfully!");
        setResendTimer(60); // 60 second cooldown
        setStep("phone-otp");
      } else {
        setError(`Failed: ${data.error || data.message || data.details || "Unknown error"}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error requesting phone OTP");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // Step 3A: Auto-Solve CAPTCHA (using 2Captcha API)
  // ============================================
  const autoSolveCaptcha = async () => {
    if (!captchaJWT || !captchaPublicKey) {
      setError("❌ CAPTCHA data missing");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      console.log("🤖 Starting automated CAPTCHA solver...");

      const response = await fetch("/api/captcha/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicKey: captchaPublicKey,
          pageUrl: "https://tinder.com",
          blob: captchaJWT,
        }),
      });

      const data = await response.json();
      console.log("🤖 Auto-solve result:", data);
      setResult(data);

      if (data.success && data.token) {
        console.log("✅ CAPTCHA auto-solved!");
        setSolvedCaptchaToken(data.token);
        setError("");

        // Show success message
        alert(
          `✅ CAPTCHA Solved Automatically!\n\n` +
          `Time: ${data.timeElapsed}\n` +
          `Cost: ${data.cost}\n\n` +
          `Click "Submit CAPTCHA Solution" to continue.`
        );
      } else {
        setError(
          `Auto-solve failed: ${data.error || "Unknown error"}\n` +
          (data.hint || "Check 2Captcha API key and balance")
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `Auto-solve error: ${err.message}`
          : "Error auto-solving CAPTCHA"
      );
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
        console.log("✅ CAPTCHA solved! Automatically retrying phone OTP request...");

        // Clear CAPTCHA state
        setCaptchaJWT("");
        setCaptchaPublicKey("");
        setSolvedCaptchaToken("");
        setError("");

        // Automatically retry phone OTP request
        alert("✅ CAPTCHA Solved!\n\nNow requesting phone OTP...");
        await requestPhoneOTP();
      } else if (data.hasCaptcha) {
        setError("❌ CAPTCHA solve failed or new challenge issued. The token may be incorrect or expired. Try again.");
      } else {
        setError(`Failed: ${data.message || data.error || "Unknown error"}`);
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
          {/* Step 1: Email */}
          {step === "email" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-800">📧 Step 1: Email Address</h2>

              {/* Debug info - remove after testing */}
              {process.env.NODE_ENV === 'development' && (
                <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded">
                  Email: "{email}" | Length: {email.length} | Valid: {email.length >= 3 ? '✅' : '❌'}
                </div>
              )}

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value.trim())}
                onBlur={(e) => setEmail(e.target.value.trim())}
                placeholder="user@example.com"
                autoComplete="email"
                inputMode="email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 text-base"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  console.log('Button clicked!', { email, loading });
                  sendEmailOTP();
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  if (!loading) {
                    console.log('Touch end!', { email });
                    sendEmailOTP();
                  }
                }}
                disabled={loading}
                className="w-full bg-pink-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
                style={{
                  WebkitTapHighlightColor: 'rgba(0,0,0,0)',
                  touchAction: 'manipulation',
                }}
              >
                {loading ? "Sending..." : "Send Email OTP"}
              </button>

              <button
                type="button"
                onClick={() => alert('Test button works!')}
                className="w-full bg-gray-500 text-white py-2 rounded text-sm"
              >
                🧪 Test (Click to verify JS)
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
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-center text-3xl tracking-widest font-bold"
              />
              <button
                onClick={verifyEmailOTP}
                disabled={loading || emailOtp.length !== 6}
                className="w-full bg-pink-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50 hover:bg-pink-600 active:bg-pink-700 transition-colors touch-manipulation"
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
                  <li><strong>Note:</strong> Tinder may require CAPTCHA verification</li>
                </ul>
              </div>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+254716957179"
                inputMode="tel"
                autoComplete="tel"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg"
              />
              <button
                onClick={requestPhoneOTP}
                disabled={loading || !phone}
                className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50 hover:bg-blue-600 active:bg-blue-700 transition-colors touch-manipulation"
              >
                {loading ? "Requesting..." : "Request Phone OTP"}
              </button>
            </div>
          )}

          {/* Step 3B: CAPTCHA Challenge */}
          {step === "captcha" && captchaJWT && (
            <div className="space-y-4">
              <div className="bg-orange-50 p-4 rounded-lg border-2 border-orange-300">
                <h2 className="text-xl font-bold text-orange-800 mb-2">
                  🤖 Step 3B: CAPTCHA Challenge Detected
                </h2>
                <p className="text-orange-700 mb-3">
                  Tinder requires CAPTCHA verification before sending the SMS code.
                </p>
              </div>

              <div className="bg-white p-4 rounded-lg border border-gray-300 space-y-3">
                <div>
                  <label className="text-sm font-semibold text-gray-700">Public Key:</label>
                  <div className="bg-gray-100 p-2 rounded text-sm font-mono break-all">
                    {captchaPublicKey}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700">Challenge JWT:</label>
                  <div className="bg-gray-100 p-2 rounded text-xs font-mono break-all max-h-20 overflow-auto">
                    {captchaJWT}
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm">
                  <strong className="text-blue-800">🤖 Option 1: Auto-Solve (Recommended)</strong>
                  <p className="text-blue-700 mt-1">
                    Click the button below to automatically solve using 2Captcha API.
                  </p>
                </div>
              </div>

              <button
                onClick={autoSolveCaptcha}
                disabled={loading}
                className="w-full bg-purple-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50 hover:bg-purple-600 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⏳</span> Solving CAPTCHA (10-30s)...
                  </>
                ) : (
                  <>🤖 Auto-Solve CAPTCHA with 2Captcha</>
                )}
              </button>

              <div className="border-t border-gray-300 my-4 relative">
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-gray-500 text-sm">
                  OR
                </span>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm mb-3">
                  <strong className="text-blue-800">📋 Option 2: Manual Solve</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1 text-blue-700 text-xs">
                    <li>Go to <a href="https://2captcha.com" target="_blank" rel="noopener" className="underline">2Captcha.com</a> or <a href="https://capsolver.com" target="_blank" rel="noopener" className="underline">CapSolver.com</a></li>
                    <li>Select <strong>Arkose Labs / FunCaptcha</strong> solver</li>
                    <li>Paste the <strong>Public Key</strong> above</li>
                    <li>Paste the full <strong>Challenge JWT</strong> above</li>
                    <li>Set website URL: <code className="bg-white px-1 rounded">https://tinder.com</code></li>
                    <li>Wait for the solver to return a token</li>
                    <li>Paste the solved token below</li>
                  </ol>
                </div>

                <textarea
                  value={solvedCaptchaToken}
                  onChange={(e) => setSolvedCaptchaToken(e.target.value)}
                  placeholder="Paste the solved CAPTCHA token here (long string from solver service)..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg h-24 font-mono text-sm"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={submitCaptcha}
                  disabled={loading || !solvedCaptchaToken}
                  className="flex-1 bg-green-500 text-white py-3 rounded-lg font-semibold disabled:opacity-50 hover:bg-green-600"
                >
                  {loading ? "Submitting..." : "✅ Submit CAPTCHA Solution"}
                </button>

                <button
                  onClick={() => {
                    setCaptchaJWT("");
                    setCaptchaPublicKey("");
                    setSolvedCaptchaToken("");
                    setError("");
                  }}
                  className="px-6 bg-gray-500 text-white py-3 rounded-lg font-semibold hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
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
