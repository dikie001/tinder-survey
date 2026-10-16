"use client";

import { useState, useEffect, useRef } from "react";

type Step = "email" | "email-otp" | "phone" | "captcha" | "phone-otp" | "success";

// ─── Tinder Flame SVG ────────────────────────────────────────────────────────
function TinderFlame({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M24 2C24 2 16 14 16 22C16 28.627 19.582 34 24 34C28.418 34 32 28.627 32 22C32 14 24 2 24 2Z"
        fill="#FF5E78"
      />
      <path
        d="M22 26C22 28.5 22.9 32 24 32C25.1 32 26 28.5 26 26C26 23 24 17 24 17C24 17 22 23 22 26Z"
        fill="#FF464F"
      />
    </svg>
  );
}

// ─── Step indicator ───────────────────────────────────────────────────────────
const STEPS: { key: Step; label: string; icon: string }[] = [
  { key: "email",     label: "Email",     icon: "✉️" },
  { key: "email-otp", label: "Email OTP", icon: "🔢" },
  { key: "phone",     label: "Phone",     icon: "📱" },
  { key: "phone-otp", label: "Phone OTP", icon: "🔢" },
  { key: "success",   label: "Done",      icon: "✅" },
];

const STEP_ORDER: Step[] = ["email", "email-otp", "phone", "captcha", "phone-otp", "success"];

function stepIndex(s: Step) {
  return STEP_ORDER.indexOf(s);
}

// ─── 6-digit OTP input ────────────────────────────────────────────────────────
function OtpInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handle = (i: number, raw: string) => {
    // Handle paste
    if (raw.length > 1) {
      const digits = raw.replace(/\D/g, "").slice(0, 6).split("");
      const next = ["", "", "", "", "", ""].map((_, idx) => digits[idx] ?? "");
      onChange(next);
      const focus = Math.min(digits.length, 5);
      refs.current[focus]?.focus();
      return;
    }
    if (raw && !/^\d$/.test(raw)) return;
    const next = [...value];
    next[i] = raw;
    onChange(next);
    if (raw && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !value[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

  return (
    <div className="flex justify-center gap-2 sm:gap-3">
      {value.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          id={`otp-${i}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          value={digit}
          onChange={(e) => handle(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onFocus={(e) => e.target.select()}
          className="w-11 h-14 sm:w-13 sm:h-16 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:border-tinder-primary focus:ring-2 focus:ring-pink-200 focus:bg-white transition-all"
          style={{ width: "2.75rem", height: "3.5rem" }}
          autoComplete={i === 0 ? "one-time-code" : "off"}
        />
      ))}
    </div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function AccountVerificationPage() {
  const [step, setStep] = useState<Step>("email");

  // Email
  const [email, setEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState(["", "", "", "", "", ""]);

  // Phone
  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState(["", "", "", "", "", ""]);

  // Session state (threaded through all Tinder API calls)
  const [refreshToken, setRefreshToken] = useState("");
  const [sessionIds, setSessionIds] = useState<{
    appSessionId: string;
    persistentDeviceId: string;
    funnelSessionId: string;
  } | null>(null);

  // CAPTCHA
  const [captchaJWT, setCaptchaJWT] = useState("");
  const [captchaPublicKey, setCaptchaPublicKey] = useState("");
  const [solvedCaptchaToken, setSolvedCaptchaToken] = useState("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  // Resend countdown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const clearError = () => setError("");

  // ── Step 1: Send email OTP via real Tinder API ──────────────────────────────
  const sendEmailOTP = async () => {
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    clearError();
    try {
      const res = await fetch("/api/tinder/real/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.status === 200 && data.refresh_token) {
        setRefreshToken(data.refresh_token);
        setSessionIds(data.session_ids);
        setStep("email-otp");
      } else {
        setError(data.error || "Failed to send email OTP. Please try again.");
      }
    } catch {
      setError("Network error — please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify email OTP ────────────────────────────────────────────────
  const verifyEmailOTP = async () => {
    const otp = emailOtp.join("");
    if (otp.length !== 6) {
      setError("Enter all 6 digits.");
      return;
    }
    setLoading(true);
    clearError();
    try {
      const payload: Record<string, string> = { email, otp, refreshToken };
      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;
      }
      const res = await fetch("/api/tinder/real/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success && data.status === 200) {
        setStep("phone");
      } else {
        setError(data.error || "Invalid code — double-check and try again.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Request phone OTP (may trigger CAPTCHA) ─────────────────────────
  const requestPhoneOTP = async () => {
    if (!phone || phone.replace(/\D/g, "").length < 10) {
      setError("Enter a valid phone number with country code (e.g. +15551234567).");
      return;
    }
    setLoading(true);
    clearError();
    try {
      const payload: Record<string, string> = { phone, refreshToken, email };
      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;
      }
      const res = await fetch("/api/tinder/real/send-phone-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.requiresCaptcha && data.captcha) {
        setCaptchaJWT(data.captcha.jwt);
        setCaptchaPublicKey(data.captcha.publicKey);
        setStep("captcha");
      } else if (data.success) {
        setResendTimer(60);
        setStep("phone-otp");
      } else {
        setError(data.error || data.message || "Failed to send SMS. Try again.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3A: Auto-solve CAPTCHA ─────────────────────────────────────────────
  const autoSolveCaptcha = async () => {
    setLoading(true);
    clearError();
    try {
      const res = await fetch("/api/captcha/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicKey: captchaPublicKey,
          pageUrl: "https://tinder.com",
          blob: captchaJWT,
        }),
      });
      const data = await res.json();

      if (data.success && data.token) {
        setSolvedCaptchaToken(data.token);
      } else {
        setError(data.error || "Auto-solve failed. Paste the token manually.");
      }
    } catch {
      setError("Network error during CAPTCHA solve.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3B: Submit CAPTCHA solution ────────────────────────────────────────
  const submitCaptcha = async () => {
    if (!solvedCaptchaToken) {
      setError("Paste the solved CAPTCHA token first.");
      return;
    }
    setLoading(true);
    clearError();
    try {
      const payload: Record<string, string> = {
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
      const res = await fetch("/api/tinder/real/submit-captcha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success && data.hasPhone) {
        // Reset CAPTCHA state and request phone OTP
        setCaptchaJWT("");
        setCaptchaPublicKey("");
        setSolvedCaptchaToken("");
        clearError();
        // Retry phone OTP request now that captcha is solved
        await requestPhoneOTP();
      } else if (data.hasCaptcha) {
        setError("CAPTCHA solve rejected or a new challenge was issued. Try again.");
      } else {
        setError(data.error || data.message || "Unexpected response. Please try again.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 4: Verify phone OTP ────────────────────────────────────────────────
  const verifyPhoneOTP = async () => {
    const otp = phoneOtp.join("");
    if (otp.length !== 6) {
      setError("Enter all 6 digits.");
      return;
    }
    setLoading(true);
    clearError();
    try {
      const payload: Record<string, string> = { otp, phone, refreshToken, email };
      if (sessionIds) {
        payload.appSessionId = sessionIds.appSessionId;
        payload.persistentDeviceId = sessionIds.persistentDeviceId;
        payload.funnelSessionId = sessionIds.funnelSessionId;
      }
      const res = await fetch("/api/tinder/real/verify-phone-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success && (data.otp_validated || data.auth_token)) {
        setStep("success");
      } else {
        setError(data.error || "Invalid code — check your SMS and try again.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Visible step index for progress bar (CAPTCHA is hidden, sits between phone & phone-otp)
  const visibleStep = step === "captcha" ? "phone" : step;
  const currentVisibleIdx = STEPS.findIndex((s) => s.key === visibleStep);

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col">

      {/* ── Header ── */}
      <header className="bg-white/90 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <TinderFlame size={34} />
            <span className="text-2xl font-bold text-gray-900 tinder-title tracking-tight">tinder</span>
          </div>
          <span className="text-sm text-gray-500 font-medium">Account Verification</span>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 flex items-center justify-center p-4 py-10">
        <div className="w-full max-w-md">

          {/* Progress bar — hidden on success/captcha */}
          {step !== "success" && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                {STEPS.map((s, i) => {
                  const done = i < currentVisibleIdx;
                  const active = i === currentVisibleIdx;
                  return (
                    <div key={s.key} className="flex flex-col items-center gap-1 flex-1">
                      <div
                        className={[
                          "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300",
                          done
                            ? "bg-gradient-to-br from-tinder-primary to-pink-600 text-white shadow-md"
                            : active
                            ? "bg-gradient-to-br from-tinder-primary to-pink-600 text-white shadow-lg ring-4 ring-pink-100"
                            : "bg-gray-100 text-gray-400",
                        ].join(" ")}
                      >
                        {done ? (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          <span className="text-xs">{i + 1}</span>
                        )}
                      </div>
                      <span className={`text-[10px] font-semibold ${active ? "text-tinder-primary" : done ? "text-gray-500" : "text-gray-300"}`}>
                        {s.label}
                      </span>
                      {/* connector line */}
                      {i < STEPS.length - 1 && (
                        <div className="absolute" style={{ display: "none" }} />
                      )}
                    </div>
                  );
                })}
              </div>
              {/* horizontal connector track */}
              <div className="relative h-1 bg-gray-100 rounded-full mx-4 -mt-5 mb-2">
                <div
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-tinder-primary to-pink-500 rounded-full transition-all duration-500"
                  style={{ width: `${(currentVisibleIdx / (STEPS.length - 1)) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* ── Card ── */}
          <div className="bg-white rounded-3xl shadow-2xl border border-pink-100 overflow-hidden">

            {/* Card header gradient strip */}
            <div className="h-1.5 bg-gradient-to-r from-tinder-primary via-pink-400 to-tinder-secondary" />

            <div className="p-8 md:p-10">

              {/* ═══════════════════════════════════════════
                  STEP 1 — EMAIL INPUT
              ═══════════════════════════════════════════ */}
              {step === "email" && (
                <div>
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-2xl mb-4">
                      <svg className="w-8 h-8 text-tinder-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tinder-title mb-1.5">Verify your email</h1>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      We'll send a one-time code to your inbox to confirm your identity.
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); clearError(); }}
                        onKeyDown={(e) => e.key === "Enter" && sendEmailOTP()}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-tinder-primary focus:ring-2 focus:ring-pink-100 transition-all bg-gray-50 focus:bg-white"
                      />
                    </div>

                    <ErrorMessage message={error} />

                    <button
                      onClick={sendEmailOTP}
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 disabled:opacity-60 text-white font-bold py-4 rounded-full transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-base"
                    >
                      {loading ? <><Spinner /> Sending…</> : "Send Code →"}
                    </button>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════
                  STEP 2 — EMAIL OTP
              ═══════════════════════════════════════════ */}
              {step === "email-otp" && (
                <div>
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-2xl mb-4">
                      <svg className="w-8 h-8 text-tinder-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tinder-title mb-1.5">Check your inbox</h1>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      We sent a 6-digit code to <span className="font-semibold text-gray-700">{email}</span>
                    </p>
                  </div>

                  <div className="space-y-6">
                    <OtpInput value={emailOtp} onChange={setEmailOtp} />

                    <ErrorMessage message={error} />

                    <button
                      onClick={verifyEmailOTP}
                      disabled={loading || emailOtp.join("").length !== 6}
                      className="w-full bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 disabled:opacity-60 text-white font-bold py-4 rounded-full transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-base"
                    >
                      {loading ? <><Spinner /> Verifying…</> : "Verify Email →"}
                    </button>

                    <div className="text-center">
                      <button
                        onClick={() => { setStep("email"); setEmailOtp(["","","","","",""]); clearError(); }}
                        className="text-sm text-gray-400 hover:text-tinder-primary transition-colors font-medium"
                      >
                        ← Change email address
                      </button>
                      <span className="text-gray-300 mx-3">|</span>
                      <button
                        onClick={sendEmailOTP}
                        disabled={loading}
                        className="text-sm text-tinder-primary hover:text-pink-700 font-semibold transition-colors disabled:opacity-50"
                      >
                        Resend code
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════
                  STEP 3 — PHONE INPUT
              ═══════════════════════════════════════════ */}
              {step === "phone" && (
                <div>
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-2xl mb-4">
                      <svg className="w-8 h-8 text-tinder-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tinder-title mb-1.5">Add your phone</h1>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      We'll text a code to confirm your number. Use international format.
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone number</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => { setPhone(e.target.value); clearError(); }}
                        onKeyDown={(e) => e.key === "Enter" && requestPhoneOTP()}
                        placeholder="+1 555 123 4567"
                        autoComplete="tel"
                        inputMode="tel"
                        className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-base focus:outline-none focus:border-tinder-primary focus:ring-2 focus:ring-pink-100 transition-all bg-gray-50 focus:bg-white"
                      />
                      <p className="text-xs text-gray-400 mt-1.5">Include country code — e.g. +1 for US, +44 for UK</p>
                    </div>

                    <ErrorMessage message={error} />

                    <button
                      onClick={requestPhoneOTP}
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 disabled:opacity-60 text-white font-bold py-4 rounded-full transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-base"
                    >
                      {loading ? <><Spinner /> Sending SMS…</> : "Send SMS Code →"}
                    </button>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════
                  STEP 3B — CAPTCHA CHALLENGE
              ═══════════════════════════════════════════ */}
              {step === "captcha" && (
                <div>
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-50 rounded-2xl mb-4">
                      <svg className="w-8 h-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                    <h1 className="text-2xl font-extrabold text-gray-900 tinder-title mb-1.5">Security check</h1>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      Tinder needs to verify you're not a bot before sending the SMS.
                    </p>
                  </div>

                  {/* CAPTCHA details */}
                  <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 mb-5 space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-gray-600 mb-1">Public Key</p>
                      <p className="font-mono text-gray-500 break-all bg-white rounded-lg px-3 py-2 border border-gray-200">{captchaPublicKey || "—"}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-600 mb-1">Challenge JWT</p>
                      <p className="font-mono text-gray-500 break-all bg-white rounded-lg px-3 py-2 border border-gray-200 max-h-16 overflow-auto">{captchaJWT ? captchaJWT.slice(0, 120) + "…" : "—"}</p>
                    </div>
                  </div>

                  {/* Auto-solve */}
                  <button
                    onClick={autoSolveCaptcha}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 disabled:opacity-60 text-white font-bold py-4 rounded-full transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-base mb-4"
                  >
                    {loading ? (
                      <><Spinner /> Solving CAPTCHA (10–30s)…</>
                    ) : (
                      <>🤖 Auto-Solve with 2Captcha</>
                    )}
                  </button>

                  <div className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">or paste manually</span>
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>

                  {/* Manual paste */}
                  <div className="space-y-3">
                    <div className="bg-blue-50 rounded-xl border border-blue-100 p-3 text-xs text-blue-700">
                      <p className="font-semibold mb-1">Manual solve instructions</p>
                      <ol className="list-decimal list-inside space-y-0.5">
                        <li>Go to <a href="https://2captcha.com" target="_blank" rel="noopener noreferrer" className="underline font-medium">2captcha.com</a> or <a href="https://capsolver.com" target="_blank" rel="noopener noreferrer" className="underline font-medium">capsolver.com</a></li>
                        <li>Select <strong>Arkose Labs / FunCaptcha</strong></li>
                        <li>Paste the public key and challenge JWT above</li>
                        <li>Set page URL to <code className="bg-white px-1 rounded">https://tinder.com</code></li>
                        <li>Paste the solved token below</li>
                      </ol>
                    </div>

                    <textarea
                      value={solvedCaptchaToken}
                      onChange={(e) => { setSolvedCaptchaToken(e.target.value); clearError(); }}
                      placeholder="Paste the solved CAPTCHA token here…"
                      rows={3}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:border-tinder-primary focus:ring-2 focus:ring-pink-100 transition-all bg-gray-50 resize-none"
                    />

                    <ErrorMessage message={error} />

                    <div className="flex gap-3">
                      <button
                        onClick={() => { setStep("phone"); setCaptchaJWT(""); setCaptchaPublicKey(""); setSolvedCaptchaToken(""); clearError(); }}
                        className="flex-1 px-4 py-3.5 border-2 border-gray-200 text-gray-600 font-bold rounded-full hover:bg-gray-50 transition-all text-sm"
                      >
                        ← Back
                      </button>
                      <button
                        onClick={submitCaptcha}
                        disabled={loading || !solvedCaptchaToken}
                        className="flex-[2] bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 disabled:opacity-60 text-white font-bold py-3.5 rounded-full transition-all shadow-lg flex items-center justify-center gap-2 text-sm"
                      >
                        {loading ? <><Spinner /> Submitting…</> : "Submit & Continue →"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════
                  STEP 4 — PHONE OTP
              ═══════════════════════════════════════════ */}
              {step === "phone-otp" && (
                <div>
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-2xl mb-4">
                      <svg className="w-8 h-8 text-tinder-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                    </div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tinder-title mb-1.5">Check your texts</h1>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      Code sent to <span className="font-semibold text-gray-700">{phone}</span>
                    </p>
                  </div>

                  <div className="space-y-6">
                    <OtpInput value={phoneOtp} onChange={setPhoneOtp} />

                    <ErrorMessage message={error} />

                    <button
                      onClick={verifyPhoneOTP}
                      disabled={loading || phoneOtp.join("").length !== 6}
                      className="w-full bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 disabled:opacity-60 text-white font-bold py-4 rounded-full transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-base"
                    >
                      {loading ? <><Spinner /> Verifying…</> : "Verify Phone →"}
                    </button>

                    <div className="text-center space-y-2">
                      <p className="text-xs text-gray-400">Didn't get a code?</p>
                      <button
                        onClick={requestPhoneOTP}
                        disabled={loading || resendTimer > 0}
                        className="text-sm text-tinder-primary hover:text-pink-700 font-semibold transition-colors disabled:text-gray-300 disabled:cursor-not-allowed"
                      >
                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend SMS"}
                      </button>
                      <span className="text-gray-200 mx-2">|</span>
                      <button
                        onClick={() => { setStep("phone"); setPhoneOtp(["","","","","",""]); clearError(); }}
                        className="text-sm text-gray-400 hover:text-gray-600 font-medium transition-colors"
                      >
                        Change number
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════
                  STEP 5 — SUCCESS
              ═══════════════════════════════════════════ */}
              {step === "success" && (
                <div className="text-center py-4">
                  {/* Animated checkmark */}
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full shadow-lg mb-6">
                    <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>

                  <h1 className="text-3xl font-extrabold text-gray-900 tinder-title mb-2">
                    You're verified!
                  </h1>
                  <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                    Your identity has been confirmed. Welcome to Tinder.
                  </p>

                  {/* Summary */}
                  <div className="bg-gray-50 rounded-2xl border border-gray-100 divide-y divide-gray-100 mb-8 text-left">
                    <div className="flex items-center gap-3 px-5 py-3.5">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</p>
                        <p className="text-sm font-semibold text-gray-800">{email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 px-5 py-3.5">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Phone</p>
                        <p className="text-sm font-semibold text-gray-800">{phone}</p>
                      </div>
                    </div>
                  </div>

                  <a
                    href="/"
                    className="inline-block w-full bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-4 rounded-full transition-all shadow-lg hover:shadow-xl text-base"
                  >
                    Continue →
                  </a>
                </div>
              )}

            </div>
          </div>

          {/* Footer note */}
          {step !== "success" && (
            <p className="text-center text-xs text-gray-400 mt-6">
              🔒 Your information is encrypted and never shared.
            </p>
          )}

        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-xs text-gray-400">
          <p>
            © 2026 Tinder.{" "}
            <a href="#" className="text-tinder-primary hover:text-pink-700 font-medium">Privacy Policy</a>
            {" · "}
            <a href="#" className="text-tinder-primary hover:text-pink-700 font-medium">Terms of Service</a>
          </p>
        </div>
      </footer>

    </div>
  );
}

// ─── Error message helper ──────────────────────────────────────────────────────
function ErrorMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 text-red-700 text-sm font-medium px-4 py-3 rounded-xl">
      <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      <span>{message}</span>
    </div>
  );
}
