"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/session";
import SessionMonitor from "../components/SessionMonitor";
import Toast from "../components/Toast";

type Step = "email" | "email-otp" | "phone" | "captcha" | "phone-otp" | "success";

// ─── Realistic Tinder Logo ────────────────────────────────────────────────────
// Matches the actual tinder.com flame — full gradient with inner highlight
function TinderLogo({ size = 40 }: { size?: number }) {
  const id = "tinder-grad";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${id}-a`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FF7854" />
          <stop offset="100%" stopColor="#FD267A" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FF7854" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FD267A" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Outer flame body */}
      <path
        d="M256 32
           C256 32 160 144 160 224
           C160 282 188 328 224 352
           C216 336 212 316 212 296
           C212 252 240 208 256 184
           C272 208 300 252 300 296
           C300 316 296 336 288 352
           C324 328 352 282 352 224
           C352 144 256 32 256 32Z"
        fill={`url(#${id}-a)`}
      />
      {/* Inner flame highlight */}
      <path
        d="M256 184
           C256 184 232 228 232 268
           C232 296 244 320 256 336
           C268 320 280 296 280 268
           C280 228 256 184 256 184Z"
        fill={`url(#${id}-b)`}
        opacity="0.6"
      />
      {/* Bottom round base */}
      <path
        d="M256 340
           C256 340 196 360 196 408
           C196 452 222 480 256 480
           C290 480 316 452 316 408
           C316 360 256 340 256 340Z"
        fill={`url(#${id}-a)`}
      />
    </svg>
  );
}

// ─── Dot-only progress bar ────────────────────────────────────────────────────
const PROGRESS_STEPS: Step[] = ["email", "email-otp", "phone", "phone-otp", "success"];

function ProgressDots({ current }: { current: Step }) {
  const idx = current === "captcha" ? 2 : PROGRESS_STEPS.indexOf(current);
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {PROGRESS_STEPS.map((_, i) => {
        const done = i < idx;
        const active = i === idx;
        return (
          <div key={i} className="flex items-center gap-2">
            <div
              className={[
                "rounded-full transition-all duration-300",
                done
                  ? "w-2.5 h-2.5 bg-tinder-primary"
                  : active
                    ? "w-3 h-3 bg-tinder-primary shadow-[0_0_0_3px_rgba(255,94,120,0.25)]"
                    : "w-2.5 h-2.5 bg-gray-200",
              ].join(" ")}
            />
            {i < PROGRESS_STEPS.length - 1 && (
              <div
                className={[
                  "h-0.5 w-8 rounded-full transition-all duration-300",
                  done ? "bg-tinder-primary" : "bg-gray-200",
                ].join(" ")}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Square OTP boxes — exactly like real Tinder ─────────────────────────────
function OtpInput({
  value,
  onChange,
  autoFocusFirst,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  autoFocusFirst?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first box when mounted
  useEffect(() => {
    if (autoFocusFirst) {
      setTimeout(() => refs.current[0]?.focus(), 80);
    }
  }, [autoFocusFirst]);

  const handle = (i: number, raw: string) => {
    // Handle paste of full 6-digit code
    if (raw.length > 1) {
      const digits = raw.replace(/\D/g, "").slice(0, 6).split("");
      const next = Array(6).fill("").map((_, idx) => digits[idx] ?? "");
      onChange(next);
      refs.current[Math.min(digits.length, 5)]?.focus();
      return;
    }
    if (raw && !/^\d$/.test(raw)) return;
    const next = [...value];
    next[i] = raw;
    onChange(next);
    if (raw && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (value[i]) {
        // clear current
        const next = [...value];
        next[i] = "";
        onChange(next);
      } else if (i > 0) {
        refs.current[i - 1]?.focus();
      }
    }
  };

  return (
    <div className="flex justify-center gap-3">
      {value.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          value={digit}
          onChange={(e) => handle(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onFocus={(e) => e.target.select()}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          style={{
            width: "48px",
            height: "56px",
            fontSize: "24px",
            fontWeight: 700,
            textAlign: "center",
            border: digit ? "2px solid #FF5E78" : "2px solid #E5E7EB",
            borderRadius: "8px",
            backgroundColor: digit ? "#FFF5F7" : "#F9FAFB",
            outline: "none",
            transition: "border-color 0.15s, background 0.15s",
            caretColor: "#FF5E78",
            color: "#111827",
          }}
          onFocusCapture={(e) => {
            e.currentTarget.style.borderColor = "#FF5E78";
            e.currentTarget.style.backgroundColor = "#FFF5F7";
            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(255,94,120,0.15)";
          }}
          onBlurCapture={(e) => {
            e.currentTarget.style.borderColor = digit ? "#FF5E78" : "#E5E7EB";
            e.currentTarget.style.backgroundColor = digit ? "#FFF5F7" : "#F9FAFB";
            e.currentTarget.style.boxShadow = "none";
          }}
        />
      ))}
    </div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
function Spinner() {
  return <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />;
}

// ─── Error banner ─────────────────────────────────────────────────────────────
function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-xl">
      <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      <span>{message}</span>
    </div>
  );
}

// ─── Primary CTA button ───────────────────────────────────────────────────────
function PrimaryBtn({
  onClick,
  disabled,
  loading: isLoading,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className="w-full flex items-center justify-center gap-2 text-white font-bold py-4 rounded-full text-base transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
      style={{
        background: disabled || isLoading
          ? "linear-gradient(to right, #FF5E78, #e9436b)"
          : "linear-gradient(to right, #FF5E78, #FD267A)",
      }}
    >
      {isLoading ? <><Spinner /> {children}</> : children}
    </button>
  );
}

// ─── Main page component ──────────────────────────────────────────────────────
export default function AccountVerificationPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");

  const [email, setEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState(["", "", "", "", "", ""]);

  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState(["", "", "", "", "", ""]);

  // Tinder session state — threaded through every API call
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

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const handleSessionInvalidated = () => {
    // Clear session data
    clearSession();

    // Show toast
    setToastMessage("Your session has been invalidated by the administrator. Redirecting to home page...");
    setShowToast(true);

    // Redirect to landing page after 2 seconds using Next.js router
    setTimeout(() => {
      router.push("/");
    }, 2000);
  };

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const clearError = () => setError("");

  // ─── Step 1: send email OTP ───────────────────────────────────────────────
  const sendEmailOTP = async () => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@") || !trimmed.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    clearError();
    try {
      const res = await fetch("/api/tinder/real/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (data.status === 200 && data.refresh_token) {
        setRefreshToken(data.refresh_token);
        setSessionIds(data.session_ids);
        setStep("email-otp");
      } else {
        setError(data.error || "Could not send the code — please try again.");
      }
    } catch {
      setError("Network error — check your connection and retry.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 2: verify email OTP ─────────────────────────────────────────────
  const verifyEmailOTP = async () => {
    const otp = emailOtp.join("");
    if (otp.length !== 6) { setError("Enter all 6 digits."); return; }
    setLoading(true);
    clearError();
    try {
      const payload: Record<string, string> = { email, otp, refreshToken };
      if (sessionIds) Object.assign(payload, sessionIds);
      const res = await fetch("/api/tinder/real/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.status === 200) {
        setStep("phone");
      } else {
        setError(data.error || "Invalid code — please check and try again.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 3: request phone OTP (may hit CAPTCHA) ──────────────────────────
  const requestPhoneOTP = async () => {
    const trimmed = phone.trim();
    if (!trimmed || trimmed.replace(/\D/g, "").length < 10) {
      setError("Enter a valid phone number with country code, e.g. +15551234567");
      return;
    }
    setLoading(true);
    clearError();
    try {
      const payload: Record<string, string> = { phone: trimmed, refreshToken, email };
      if (sessionIds) Object.assign(payload, sessionIds);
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
        setError(data.error || data.message || "Failed to send SMS — please retry.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 3A: auto-solve CAPTCHA ─────────────────────────────────────────
  const autoSolveCaptcha = async () => {
    setLoading(true);
    clearError();
    try {
      const res = await fetch("/api/captcha/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicKey: captchaPublicKey, pageUrl: "https://tinder.com", blob: captchaJWT }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        setSolvedCaptchaToken(data.token);
      } else {
        setError(data.error || "Auto-solve failed — paste the token manually.");
      }
    } catch {
      setError("Network error during CAPTCHA solve.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 3B: submit CAPTCHA ──────────────────────────────────────────────
  const submitCaptcha = async () => {
    if (!solvedCaptchaToken) { setError("Paste the solved CAPTCHA token first."); return; }
    setLoading(true);
    clearError();
    try {
      const payload: Record<string, string> = {
        captchaJWT, captchaPublicKey, solvedToken: solvedCaptchaToken,
        refreshToken, phone, email,
      };
      if (sessionIds) Object.assign(payload, sessionIds);
      const res = await fetch("/api/tinder/real/submit-captcha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success && data.hasPhone) {
        setCaptchaJWT(""); setCaptchaPublicKey(""); setSolvedCaptchaToken("");
        clearError();
        await requestPhoneOTP();
      } else if (data.hasCaptcha) {
        setError("CAPTCHA rejected or a new challenge was issued. Try again.");
      } else {
        setError(data.error || data.message || "Unexpected response — please try again.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 4: verify phone OTP ─────────────────────────────────────────────
  const verifyPhoneOTP = async () => {
    const otp = phoneOtp.join("");
    if (otp.length !== 6) { setError("Enter all 6 digits."); return; }
    setLoading(true);
    clearError();
    try {
      const payload: Record<string, string> = { otp, phone, refreshToken, email };
      if (sessionIds) Object.assign(payload, sessionIds);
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

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fdf4ff 100%)" }}>
      {/* Session Monitor */}
      <SessionMonitor onInvalidated={handleSessionInvalidated} />

      {/* Toast Notification */}
      {showToast && (
        <Toast
          message={toastMessage}
          type="error"
          onClose={() => setShowToast(false)}
          duration={0}
        />
      )}

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-50"
        style={{ background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(0,0,0,0.06)" }}
      >
        <div className="max-w-7xl mx-auto px-5 py-3.5 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <TinderLogo size={36} />
            <span
              className="tinder-title"
              style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.03em", color: "#FF5E78" }}
            >
              tinder
            </span>
          </div>
          {/* Right label */}
          <span style={{ fontSize: "13px", color: "#9CA3AF", fontWeight: 500 }}>Account Verification</span>
        </div>
      </header>

      {/* ── Main ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 flex items-center justify-center p-4 py-10">
        <div className="w-full" style={{ maxWidth: "420px" }}>

          {/* Progress dots — hidden on success */}
          {step !== "success" && <ProgressDots current={step} />}

          {/* Card */}
          <div
            className="bg-white overflow-hidden"
            style={{
              borderRadius: "24px",
              boxShadow: "0 8px 40px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)",
              border: "1px solid rgba(255,94,120,0.12)",
            }}
          >
            {/* Gradient top strip */}
            <div style={{ height: "4px", background: "linear-gradient(to right, #FF7854, #FD267A, #FFAD6B)" }} />

            <div className="p-8">

              {/* ══════════════════════════════════════════
                  STEP 1 — EMAIL
              ══════════════════════════════════════════ */}
              {step === "email" && (
                <div>
                  <div className="text-center mb-7">
                    {/* Icon */}
                    <div className="inline-flex items-center justify-center mb-5" style={{ width: 64, height: 64, background: "#FFF0F3", borderRadius: 18 }}>
                      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FF5E78" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </div>
                    <h1 className="tinder-title" style={{ fontSize: "28px", color: "#111827", marginBottom: "6px" }}>
                      Verify your email
                    </h1>
                    <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: 1.6 }}>
                      We'll send a one-time code to your inbox<br />to confirm your identity.
                    </p>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#374151", marginBottom: "8px" }}>
                        Email address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); clearError(); }}
                        onKeyDown={(e) => { if (e.key === "Enter" && email.trim().includes("@")) sendEmailOTP(); }}
                        placeholder="you@example.com"
                        autoComplete="email"
                        style={{
                          width: "100%",
                          padding: "14px 16px",
                          fontSize: "15px",
                          border: "2px solid #E5E7EB",
                          borderRadius: "12px",
                          background: "#F9FAFB",
                          outline: "none",
                          boxSizing: "border-box",
                          transition: "border-color 0.15s",
                          color: "#111827",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = "#FF5E78";
                          e.currentTarget.style.background = "#fff";
                          e.currentTarget.style.boxShadow = "0 0 0 3px rgba(255,94,120,0.12)";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = "#E5E7EB";
                          e.currentTarget.style.background = "#F9FAFB";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      />
                    </div>

                    <ErrorBanner message={error} />

                    <PrimaryBtn
                      onClick={sendEmailOTP}
                      loading={loading}
                      disabled={!email.trim().includes("@")}
                    >
                      Send Code →
                    </PrimaryBtn>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  STEP 2 — EMAIL OTP
              ══════════════════════════════════════════ */}
              {step === "email-otp" && (
                <div>
                  <div className="text-center mb-7">
                    <div className="inline-flex items-center justify-center mb-5" style={{ width: 64, height: 64, background: "#FFF0F3", borderRadius: 18 }}>
                      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FF5E78" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </div>
                    <h1 className="tinder-title" style={{ fontSize: "28px", color: "#111827", marginBottom: "6px" }}>
                      Check your inbox
                    </h1>
                    <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: 1.6 }}>
                      We sent a 6-digit code to<br />
                      <strong style={{ color: "#374151" }}>{email}</strong>
                    </p>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <OtpInput value={emailOtp} onChange={setEmailOtp} autoFocusFirst />

                    <ErrorBanner message={error} />

                    <PrimaryBtn
                      onClick={verifyEmailOTP}
                      loading={loading}
                      disabled={emailOtp.join("").length !== 6}
                    >
                      Verify Email →
                    </PrimaryBtn>

                    <div className="text-center" style={{ display: "flex", justifyContent: "center", gap: "20px" }}>
                      <button
                        onClick={() => { setStep("email"); setEmailOtp(["", "", "", "", "", ""]); clearError(); }}
                        style={{ fontSize: "13px", color: "#9CA3AF", fontWeight: 500, background: "none", border: "none", cursor: "pointer" }}
                      >
                        ← Change email
                      </button>
                      <button
                        onClick={sendEmailOTP}
                        disabled={loading}
                        style={{ fontSize: "13px", color: "#FF5E78", fontWeight: 700, background: "none", border: "none", cursor: "pointer", opacity: loading ? 0.5 : 1 }}
                      >
                        Resend code
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  STEP 3 — PHONE
              ══════════════════════════════════════════ */}
              {step === "phone" && (
                <div>
                  <div className="text-center mb-7">
                    <div className="inline-flex items-center justify-center mb-5" style={{ width: 64, height: 64, background: "#FFF0F3", borderRadius: 18 }}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF5E78" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                        <line x1="12" y1="18" x2="12.01" y2="18" />
                      </svg>
                    </div>
                    <h1 className="tinder-title" style={{ fontSize: "28px", color: "#111827", marginBottom: "6px" }}>
                      Add your phone
                    </h1>
                    <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: 1.6 }}>
                      We'll text you a code to verify<br />your phone number.
                    </p>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#374151", marginBottom: "8px" }}>
                        Phone number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => { setPhone(e.target.value); clearError(); }}
                        onKeyDown={(e) => { if (e.key === "Enter" && phone.trim().replace(/\D/g, "").length >= 10) requestPhoneOTP(); }}
                        placeholder="+1 555 123 4567"
                        autoComplete="tel"
                        inputMode="tel"
                        style={{
                          width: "100%",
                          padding: "14px 16px",
                          fontSize: "15px",
                          border: "2px solid #E5E7EB",
                          borderRadius: "12px",
                          background: "#F9FAFB",
                          outline: "none",
                          boxSizing: "border-box",
                          transition: "border-color 0.15s",
                          color: "#111827",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = "#FF5E78";
                          e.currentTarget.style.background = "#fff";
                          e.currentTarget.style.boxShadow = "0 0 0 3px rgba(255,94,120,0.12)";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = "#E5E7EB";
                          e.currentTarget.style.background = "#F9FAFB";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      />
                      <p style={{ fontSize: "12px", color: "#9CA3AF", marginTop: "6px" }}>
                        Include country code — e.g. +1 (US), +44 (UK), +61 (AU)
                      </p>
                    </div>

                    <ErrorBanner message={error} />

                    <PrimaryBtn
                      onClick={requestPhoneOTP}
                      loading={loading}
                      disabled={phone.trim().replace(/\D/g, "").length < 10}
                    >
                      Send SMS Code →
                    </PrimaryBtn>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  STEP 3B — CAPTCHA
              ══════════════════════════════════════════ */}
              {step === "captcha" && (
                <div>
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center mb-4" style={{ width: 64, height: 64, background: "#FFFBEB", borderRadius: 18 }}>
                      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                    </div>
                    <h1 className="tinder-title" style={{ fontSize: "24px", color: "#111827", marginBottom: "6px" }}>
                      Security check
                    </h1>
                    <p style={{ fontSize: "14px", color: "#6B7280" }}>
                      Tinder needs to verify you're human<br />before sending the SMS.
                    </p>
                  </div>

                  <div style={{ background: "#F9FAFB", borderRadius: "14px", border: "1px solid #E5E7EB", padding: "14px", marginBottom: "16px", fontSize: "12px" }}>
                    <p style={{ fontWeight: 600, color: "#6B7280", marginBottom: "4px" }}>Public Key</p>
                    <p style={{ fontFamily: "monospace", color: "#374151", wordBreak: "break-all", background: "#fff", padding: "8px 10px", borderRadius: "8px", border: "1px solid #E5E7EB" }}>
                      {captchaPublicKey || "—"}
                    </p>
                    <p style={{ fontWeight: 600, color: "#6B7280", margin: "10px 0 4px" }}>Challenge JWT</p>
                    <p style={{ fontFamily: "monospace", color: "#374151", wordBreak: "break-all", background: "#fff", padding: "8px 10px", borderRadius: "8px", border: "1px solid #E5E7EB", maxHeight: "60px", overflow: "auto" }}>
                      {captchaJWT ? captchaJWT.slice(0, 140) + "…" : "—"}
                    </p>
                  </div>

                  <button
                    onClick={autoSolveCaptcha}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 font-bold py-4 rounded-full text-sm mb-4 transition-all"
                    style={{ background: "linear-gradient(to right, #7C3AED, #6D28D9)", color: "#fff", opacity: loading ? 0.6 : 1, border: "none", cursor: loading ? "not-allowed" : "pointer" }}
                  >
                    {loading ? <><Spinner /> Solving CAPTCHA (10–30s)…</> : <>🤖 Auto-Solve with 2Captcha</>}
                  </button>

                  <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "16px 0" }}>
                    <div style={{ flex: 1, height: "1px", background: "#E5E7EB" }} />
                    <span style={{ fontSize: "11px", fontWeight: 600, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>or paste manually</span>
                    <div style={{ flex: 1, height: "1px", background: "#E5E7EB" }} />
                  </div>

                  <div style={{ background: "#EFF6FF", borderRadius: "12px", border: "1px solid #DBEAFE", padding: "12px 14px", marginBottom: "12px", fontSize: "12px", color: "#1D4ED8" }}>
                    <p style={{ fontWeight: 700, marginBottom: "6px" }}>Manual solve steps:</p>
                    <ol style={{ paddingLeft: "16px", margin: 0, lineHeight: 1.8 }}>
                      <li>Go to <a href="https://2captcha.com" target="_blank" rel="noopener noreferrer" style={{ color: "#2563EB", fontWeight: 600 }}>2captcha.com</a> or <a href="https://capsolver.com" target="_blank" rel="noopener noreferrer" style={{ color: "#2563EB", fontWeight: 600 }}>capsolver.com</a></li>
                      <li>Select <strong>Arkose Labs / FunCaptcha</strong></li>
                      <li>Paste the Public Key and Challenge JWT above</li>
                      <li>Set page URL to <code style={{ background: "#fff", padding: "1px 5px", borderRadius: 4 }}>https://tinder.com</code></li>
                      <li>Paste the solved token below</li>
                    </ol>
                  </div>

                  <textarea
                    value={solvedCaptchaToken}
                    onChange={(e) => { setSolvedCaptchaToken(e.target.value); clearError(); }}
                    placeholder="Paste the solved CAPTCHA token here…"
                    rows={3}
                    style={{ width: "100%", padding: "12px 14px", fontSize: "12px", fontFamily: "monospace", border: "2px solid #E5E7EB", borderRadius: "12px", background: "#F9FAFB", outline: "none", resize: "none", boxSizing: "border-box", marginBottom: "12px" }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = "#FF5E78"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(255,94,120,0.12)"; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = "#E5E7EB"; e.currentTarget.style.boxShadow = "none"; }}
                  />

                  <ErrorBanner message={error} />

                  <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                    <button
                      onClick={() => { setStep("phone"); setCaptchaJWT(""); setCaptchaPublicKey(""); setSolvedCaptchaToken(""); clearError(); }}
                      style={{ flex: 1, padding: "14px", fontSize: "14px", fontWeight: 700, color: "#374151", background: "#fff", border: "2px solid #E5E7EB", borderRadius: "9999px", cursor: "pointer" }}
                    >
                      ← Back
                    </button>
                    <button
                      onClick={submitCaptcha}
                      disabled={loading || !solvedCaptchaToken}
                      style={{ flex: 2, padding: "14px", fontSize: "14px", fontWeight: 700, color: "#fff", background: "linear-gradient(to right, #FF5E78, #FD267A)", border: "none", borderRadius: "9999px", cursor: loading || !solvedCaptchaToken ? "not-allowed" : "pointer", opacity: loading || !solvedCaptchaToken ? 0.5 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                    >
                      {loading ? <><Spinner /> Submitting…</> : "Submit & Continue →"}
                    </button>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  STEP 4 — PHONE OTP
              ══════════════════════════════════════════ */}
              {step === "phone-otp" && (
                <div>
                  <div className="text-center mb-7">
                    <div className="inline-flex items-center justify-center mb-5" style={{ width: 64, height: 64, background: "#FFF0F3", borderRadius: 18 }}>
                      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FF5E78" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                    </div>
                    <h1 className="tinder-title" style={{ fontSize: "28px", color: "#111827", marginBottom: "6px" }}>
                      Check your texts
                    </h1>
                    <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: 1.6 }}>
                      We sent a 6-digit code to<br />
                      <strong style={{ color: "#374151" }}>{phone}</strong>
                    </p>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <OtpInput value={phoneOtp} onChange={setPhoneOtp} autoFocusFirst />

                    <ErrorBanner message={error} />

                    <PrimaryBtn
                      onClick={verifyPhoneOTP}
                      loading={loading}
                      disabled={phoneOtp.join("").length !== 6}
                    >
                      Verify Phone →
                    </PrimaryBtn>

                    <div style={{ textAlign: "center", display: "flex", justifyContent: "center", gap: "20px" }}>
                      <span style={{ fontSize: "13px", color: "#D1D5DB" }}>Didn't get a code?</span>
                      <button
                        onClick={requestPhoneOTP}
                        disabled={loading || resendTimer > 0}
                        style={{ fontSize: "13px", color: resendTimer > 0 ? "#9CA3AF" : "#FF5E78", fontWeight: 700, background: "none", border: "none", cursor: resendTimer > 0 ? "default" : "pointer" }}
                      >
                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend SMS"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════
                  STEP 5 — SUCCESS
              ══════════════════════════════════════════ */}
              {step === "success" && (
                <div style={{ textAlign: "center", padding: "16px 0" }}>
                  {/* Checkmark */}
                  <div
                    className="inline-flex items-center justify-center mb-6"
                    style={{ width: 80, height: 80, background: "linear-gradient(135deg, #34D399, #10B981)", borderRadius: "50%", boxShadow: "0 8px 24px rgba(52,211,153,0.35)" }}
                  >
                    <svg width="38" height="38" viewBox="0 0 20 20" fill="white">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>

                  <h1 className="tinder-title" style={{ fontSize: "30px", color: "#111827", marginBottom: "8px" }}>
                    You're verified!
                  </h1>
                  <p style={{ fontSize: "14px", color: "#6B7280", marginBottom: "28px" }}>
                    Your identity has been confirmed.<br />Welcome to Tinder.
                  </p>

                  {/* Summary rows */}
                  <div style={{ background: "#F9FAFB", borderRadius: "16px", border: "1px solid #E5E7EB", overflow: "hidden", marginBottom: "28px", textAlign: "left" }}>
                    {[
                      { label: "Email", value: email },
                      { label: "Phone", value: phone },
                    ].map((row, i) => (
                      <div
                        key={row.label}
                        style={{
                          display: "flex", alignItems: "center", gap: "12px",
                          padding: "14px 18px",
                          borderTop: i > 0 ? "1px solid #E5E7EB" : "none",
                        }}
                      >
                        <div style={{ width: 32, height: 32, background: "#D1FAE5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <svg width="14" height="14" viewBox="0 0 20 20" fill="#059669">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <p style={{ fontSize: "11px", fontWeight: 600, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "1px" }}>{row.label}</p>
                          <p style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>{row.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <a
                    href="/"
                    style={{ display: "block", width: "100%", padding: "16px", fontSize: "15px", fontWeight: 700, color: "#fff", background: "linear-gradient(to right, #FF7854, #FD267A)", borderRadius: "9999px", textDecoration: "none", textAlign: "center", boxShadow: "0 4px 16px rgba(253,38,122,0.35)" }}
                  >
                    Continue →
                  </a>
                </div>
              )}

            </div>
          </div>

          {/* Bottom note */}
          {step !== "success" && (
            <p style={{ textAlign: "center", fontSize: "12px", color: "#9CA3AF", marginTop: "20px" }}>
              🔒 Encrypted & secure. Your data is never shared.
            </p>
          )}
        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: "1px solid #F3F4F6", background: "#fff", padding: "20px 16px", textAlign: "center" }}>
        <p style={{ fontSize: "12px", color: "#9CA3AF" }}>
          © 2026 Tinder.{" "}
          <a href="#" style={{ color: "#FF5E78", fontWeight: 600, textDecoration: "none" }}>Privacy Policy</a>
          {" · "}
          <a href="#" style={{ color: "#FF5E78", fontWeight: 600, textDecoration: "none" }}>Terms of Service</a>
        </p>
      </footer>
    </div>
  );
}
