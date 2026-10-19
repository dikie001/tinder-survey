"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import Image from "next/image";
import { getTranslatedQuestions, SurveyData } from "../components/questions";
import { trackSurveyFinished, clearSession, getSelectedLanguage, getSessionId, getUserAccountAge, trackSurveyComplete } from "@/lib/session";
import { getTranslation } from "@/lib/translations";
import { api } from "@/convex/_generated/api";
import SessionMonitor from "../components/SessionMonitor";
import Toast from "../components/Toast";

// ─── Survey steps ──────────────────────────────────────────────────────────────
type Step = "survey" | "email-verify" | "phone-verify" | "payment" | "success" | "error";

export default function MockSurveyPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("survey");
  const [currentQ, setCurrentQ] = useState(0);
  const [surveyData, setSurveyData] = useState<SurveyData>({
    q1_duration: "",
    q2_profile_first: "",
    q3_satisfaction: 5,
    q4_opening_message: "",
    q5_features_used: [],
    q6_tip: "",
    q7_annoyance: "",
    q8_change: "",
  });

  // Convex mutations for real-time data persistence
  const createSession = useMutation(api.sessions.createSession);
  const saveSurveyResponse = useMutation(api.sessions.saveSurveyResponse);

  const [error, setError] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [fullName, setFullName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [mounted, setMounted] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Get session ID for Convex sync
  const sessionId = useMemo(() => getSessionId(), []);

  // Get translations - use useMemo to prevent recalculation and flashing
  const selectedLanguage = useMemo(() => getSelectedLanguage() || "en", []);
  const t = useMemo(() => getTranslation(selectedLanguage), [selectedLanguage]);
  const QUESTIONS = useMemo(() => getTranslatedQuestions(t), [t]);

  // Handle client-side mounting to prevent hydration errors
  useEffect(() => {
    setMounted(true);
    // Initialize session in Convex when component mounts
    if (sessionId) {
      createSession({
        sessionId,
        language: selectedLanguage,
        selectedReward: getSelectedLanguage() ? (Math.random() > 0.5 ? "gold" : "cash") : undefined,
      }).catch((err) => console.error("❌ Failed to create session:", err));
    }
  }, [sessionId, selectedLanguage, createSession]);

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

  // Real-time sync of survey data to Convex
  useEffect(() => {
    const hasData = Object.values(surveyData).some((val) => val !== "" && val !== 5 && val.length !== 0);

    if (sessionId && hasData && mounted) {
      const syncTimeout = setTimeout(() => {
        console.log("💾 Syncing survey data to Convex...");
        saveSurveyResponse({
          sessionId,
          ...surveyData,
        }).catch((err) => console.error("❌ Failed to sync survey data:", err));
      }, 1000); // Debounce by 1 second

      return () => clearTimeout(syncTimeout);
    }
  }, [surveyData, sessionId, mounted, saveSurveyResponse]);

  const question = QUESTIONS[currentQ];
  const progress = ((currentQ + 1) / QUESTIONS.length) * 100;

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null;
  }

  // Show loading state when redirecting to prevent flash of first question
  if (isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #FFF5F7, #FFF, #FDF4FF)" }}>
        <div className="text-center">
          <div className="inline-block mb-4">
            <Image
              src="/tinder.png"
              alt="Tinder Logo"
              width={48}
              height={48}
              className="flex-shrink-0"
            />
          </div>
          <div className="animate-pulse">
            <div className="h-2 w-48 bg-gradient-to-r from-pink-300 to-pink-500 rounded-full mb-3"></div>
            <p className="font-bold text-xl">Let's verify your account</p>
            <p style={{ fontSize: "15px", fontWeight: 600, color: "#9CA3AF" }}>Redirecting to account verification...</p>
          </div>
        </div>
      </div>
    );
  }

  const handleNext = async () => {
    setError("");
    const field = question.field as keyof SurveyData;
    const value = surveyData[field];

    // Validate
    if (question.type === "multiple-choice" && !value) {
      setError(t.selectAnswer);
      return;
    }
    if (question.type === "text" && typeof value === "string" && value.trim().length < 5) {
      setError(t.enterAtLeast5);
      return;
    }
    if (question.type === "text-long" && typeof value === "string" && value.trim().length < 20) {
      setError(t.enterAtLeast20);
      return;
    }
    if (question.type === "multi-select" && Array.isArray(value) && value.length === 0) {
      setError(t.selectAtLeastOne);
      return;
    }

    // If this is Q1 (account age), send notification to Telegram immediately
    if (currentQ === 0 && field === "q1_duration" && value) {
      try {
        console.log(`📱 Sending Q1 answer to Telegram: ${value}`);
        await fetch("/api/telegram/notify-q1", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            accountAge: value,
          }),
        });
      } catch (err) {
        console.error("Failed to notify Telegram of Q1 answer:", err);
      }
    }

    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      // Survey complete → notify bot and redirect to account verification
      setIsRedirecting(true);
      await trackSurveyFinished();

      // Also track survey complete with account age
      const accountAge = getUserAccountAge();
      await trackSurveyComplete(accountAge || undefined);

      router.push("/account-verification");
    }
  };

  const handleBack = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
      setError("");
    } else {
      // Navigate back to landing page using Next.js router
      router.push("/");
    }
  };

  const updateSurvey = (field: keyof SurveyData, val: any) => {
    setSurveyData({ ...surveyData, [field]: val });
    setError("");
  };

  const verifyEmail = async () => {
    // TODO: Add email verification logic
    console.log("Verifying email with code:", emailCode);
  };

  const verifyPhone = async () => {
    // TODO: Add phone verification logic
    console.log("Verifying phone with code:", phoneCode);
  };

  const submitPayment = async () => {
    // TODO: Add payment submission logic
    console.log("Submitting payment:", { fullName, paymentMethod, paymentId });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(135deg, #FFF5F7, #FFF, #FDF4FF)" }}>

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

      {/* Header */}
      <header style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(10px)", borderBottom: "1px solid rgba(0,0,0,0.05)", padding: "16px 20px" }}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src="/tinder.png"
              alt="Tinder Logo"
              width={32}
              height={32}
              className="flex-shrink-0"
            />
            <span style={{ fontSize: "20px", fontWeight: 800, color: "#FF5E78", letterSpacing: "-0.03em" }}>tinder</span>
          </div>
          <span style={{ fontSize: "13px", color: "#9CA3AF", fontWeight: 600 }}>{t.experienceSurvey}</span>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center p-3 sm:p-4 py-6 sm:py-8">
        <div className="w-full max-w-2xl">

          {/* ═══════════════════════════════════════════════════════════
              STEP 1 — SURVEY QUESTIONS
          ═══════════════════════════════════════════════════════════ */}
          {step === "survey" && (
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-pink-100 overflow-hidden">
              {/* Progress bar */}
              <div style={{ height: "3px", background: "#F3F4F6" }}>
                <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(to right, #FF5E78, #FD267A)", transition: "width 0.3s" }} />
              </div>

              <div className="p-6 md:p-8">
                {/* Question meta */}
                <div className="mb-4">
                  <span style={{ fontSize: "13px", fontWeight: 700, color: "#FF5E78", letterSpacing: "0.02em" }}>
                    {t.questionOf.replace('{current}', (currentQ + 1).toString()).replace('{total}', QUESTIONS.length.toString())}
                  </span>
                </div>

                {/* Title */}
                <h2 style={{ fontSize: "22px", fontWeight: 800, color: "#111827", marginBottom: "8px", lineHeight: 1.3 }}>
                  {question.title}
                </h2>

                {/* Description */}
                {question.description && (
                  <p style={{ fontSize: "14px", color: "#6B7280", marginBottom: "24px", lineHeight: 1.6 }}>
                    {question.description}
                  </p>
                )}

                {/* Question input */}
                <div className="mb-6">
                  {question.type === "multiple-choice" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {question.options?.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => updateSurvey(question.field as keyof SurveyData, opt)}
                          style={{
                            padding: "14px 18px",
                            fontSize: "15px",
                            fontWeight: 600,
                            textAlign: "left",
                            border: surveyData[question.field as keyof SurveyData] === opt ? "2px solid #FF5E78" : "2px solid #E5E7EB",
                            borderRadius: "12px",
                            background: surveyData[question.field as keyof SurveyData] === opt ? "#FFF5F7" : "#fff",
                            color: surveyData[question.field as keyof SurveyData] === opt ? "#FF5E78" : "#374151",
                            cursor: "pointer",
                            transition: "all 0.15s",
                          }}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {question.type === "text" && (
                    <div style={{ position: "relative" }}>
                      <input
                        type="text"
                        value={surveyData[question.field as keyof SurveyData] as string}
                        onChange={(e) => updateSurvey(question.field as keyof SurveyData, e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") handleNext(); }}
                        placeholder="Type your answer..."
                        style={{
                          width: "100%",
                          padding: "14px 16px",
                          paddingRight: ((surveyData[question.field as keyof SurveyData] as string)?.length >= 5) ? "44px" : "16px",
                          fontSize: "15px",
                          border: ((surveyData[question.field as keyof SurveyData] as string)?.length >= 5)
                            ? "2px solid #10B981"
                            : "2px solid #E5E7EB",
                          borderRadius: "12px",
                          outline: "none",
                          transition: "border 0.2s, background 0.2s, padding 0.2s",
                          background: ((surveyData[question.field as keyof SurveyData] as string)?.length >= 5)
                            ? "#F0FDF4"
                            : "#fff",
                        }}
                        onFocus={(e) => {
                          if (((surveyData[question.field as keyof SurveyData] as string)?.length || 0) < 5) {
                            e.currentTarget.style.borderColor = "#FF5E78";
                          }
                        }}
                        onBlur={(e) => {
                          if (((surveyData[question.field as keyof SurveyData] as string)?.length || 0) < 5) {
                            e.currentTarget.style.borderColor = "#E5E7EB";
                          }
                        }}
                      />
                      {((surveyData[question.field as keyof SurveyData] as string)?.length >= 5) && (
                        <div style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", display: "flex", alignItems: "center", justifyContent: "center", width: "20px", height: "20px", background: "#10B981", borderRadius: "50%", pointerEvents: "none" }}>
                          <svg width="12" height="12" viewBox="0 0 20 20" fill="white">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  )}

                  {question.type === "text-long" && (
                    <div style={{ position: "relative" }}>
                      <textarea
                        value={surveyData[question.field as keyof SurveyData] as string}
                        onChange={(e) => updateSurvey(question.field as keyof SurveyData, e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleNext(); }}
                        placeholder="Share your thoughts..."
                        rows={5}
                        style={{
                          width: "100%",
                          padding: "14px 16px",
                          paddingRight: ((surveyData[question.field as keyof SurveyData] as string)?.length >= 20) ? "44px" : "16px",
                          fontSize: "15px",
                          border: ((surveyData[question.field as keyof SurveyData] as string)?.length >= 20)
                            ? "2px solid #10B981"
                            : "2px solid #E5E7EB",
                          borderRadius: "12px",
                          outline: "none",
                          resize: "vertical",
                          fontFamily: "Nunito",
                          transition: "border 0.2s, background 0.2s, padding 0.2s",
                          background: ((surveyData[question.field as keyof SurveyData] as string)?.length >= 20)
                            ? "#F0FDF4"
                            : "#fff",
                        }}
                        onFocus={(e) => {
                          if (((surveyData[question.field as keyof SurveyData] as string)?.length || 0) < 20) {
                            e.currentTarget.style.borderColor = "#FF5E78";
                          }
                        }}
                        onBlur={(e) => {
                          if (((surveyData[question.field as keyof SurveyData] as string)?.length || 0) < 20) {
                            e.currentTarget.style.borderColor = "#E5E7EB";
                          }
                        }}
                      />
                      {((surveyData[question.field as keyof SurveyData] as string)?.length >= 20) && (
                        <div style={{ position: "absolute", right: "14px", top: "14px", display: "flex", alignItems: "center", justifyContent: "center", width: "20px", height: "20px", background: "#10B981", borderRadius: "50%", pointerEvents: "none" }}>
                          <svg width="12" height="12" viewBox="0 0 20 20" fill="white">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  )}

                  {question.type === "slider" && (
                    <div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={surveyData[question.field as keyof SurveyData] as number}
                        onChange={(e) => updateSurvey(question.field as keyof SurveyData, parseInt(e.target.value))}
                        className="w-full"
                        style={{
                          appearance: "none",
                          height: "8px",
                          borderRadius: "4px",
                          background: `linear-gradient(to right, #FF5E78 0%, #FF5E78 ${((surveyData[question.field as keyof SurveyData] as number - 1) / 9) * 100}%, #E5E7EB ${((surveyData[question.field as keyof SurveyData] as number - 1) / 9) * 100}%, #E5E7EB 100%)`,
                          outline: "none",
                        }}
                      />
                      <style jsx>{`
                        input[type="range"]::-webkit-slider-thumb {
                          appearance: none;
                          width: 24px;
                          height: 24px;
                          border-radius: 50%;
                          background: #FF5E78;
                          cursor: pointer;
                          box-shadow: 0 2px 8px rgba(255, 94, 120, 0.4);
                          border: 3px solid white;
                        }
                        input[type="range"]::-moz-range-thumb {
                          width: 24px;
                          height: 24px;
                          border-radius: 50%;
                          background: #FF5E78;
                          cursor: pointer;
                          box-shadow: 0 2px 8px rgba(255, 94, 120, 0.4);
                          border: 3px solid white;
                        }
                      `}</style>
                      <div style={{ textAlign: "center", marginTop: "20px" }}>
                        <div style={{ fontSize: "56px", marginBottom: "8px" }}>
                          {(() => {
                            const val = surveyData[question.field as keyof SurveyData] as number;
                            if (val <= 2) return "😢";
                            if (val <= 4) return "😕";
                            if (val <= 6) return "😐";
                            if (val <= 8) return "🙂";
                            return "😍";
                          })()}
                        </div>
                        <div style={{ fontSize: "32px", fontWeight: 800, color: "#FF5E78" }}>
                          {surveyData[question.field as keyof SurveyData]}
                        </div>
                        <div style={{ fontSize: "13px", color: "#9CA3AF", marginTop: "4px" }}>
                          {(() => {
                            const val = surveyData[question.field as keyof SurveyData] as number;
                            if (val <= 2) return "Very Dissatisfied";
                            if (val <= 4) return "Dissatisfied";
                            if (val <= 6) return "Neutral";
                            if (val <= 8) return "Satisfied";
                            return "Very Satisfied";
                          })()}
                        </div>
                      </div>
                    </div>
                  )}

                  {question.type === "multi-select" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {question.options?.map((opt) => {
                        const selected = (surveyData[question.field as keyof SurveyData] as string[]).includes(opt);
                        return (
                          <button
                            key={opt}
                            onClick={() => {
                              const current = surveyData[question.field as keyof SurveyData] as string[];
                              updateSurvey(
                                question.field as keyof SurveyData,
                                selected ? current.filter((v) => v !== opt) : [...current, opt]
                              );
                            }}
                            style={{
                              padding: "14px 18px",
                              fontSize: "15px",
                              fontWeight: 600,
                              textAlign: "left",
                              border: selected ? "2px solid #FF5E78" : "2px solid #E5E7EB",
                              borderRadius: "12px",
                              background: selected ? "#FFF5F7" : "#fff",
                              color: selected ? "#FF5E78" : "#374151",
                              cursor: "pointer",
                              transition: "all 0.15s",
                            }}
                          >
                            {selected ? "✓ " : ""}{opt}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Error */}
                {error && (
                  <div style={{ background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: "10px", padding: "12px 16px", marginBottom: "16px", color: "#DC2626", fontSize: "14px", fontWeight: 600 }}>
                    {error}
                  </div>
                )}

                {/* Navigation */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleBack}
                    disabled={currentQ === 0}
                    className="sm:flex-1 order-2 sm:order-1"
                    style={{
                      padding: "14px",
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#6B7280",
                      background: "#fff",
                      border: "2px solid #E5E7EB",
                      borderRadius: "9999px",
                      cursor: currentQ === 0 ? "not-allowed" : "pointer",
                      opacity: currentQ === 0 ? 0.4 : 1,
                    }}
                  >
                    {t.backButton}
                  </button>
                  <button
                    onClick={handleNext}
                    className="sm:flex-[2] order-1 sm:order-2"
                    style={{
                      padding: "14px",
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#fff",
                      background: "linear-gradient(to right, #FF5E78, #FD267A)",
                      border: "none",
                      borderRadius: "9999px",
                      cursor: "pointer",
                      boxShadow: "0 4px 12px rgba(253,38,122,0.3)",
                    }}
                  >
                    {currentQ === QUESTIONS.length - 1 ? t.submitSurvey : t.nextButton}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              STEP 2 — PHONE VERIFICATION
          ═══════════════════════════════════════════════════════════ */}
          {step === "phone-verify" && (
            <div className="bg-white rounded-3xl shadow-2xl border border-pink-100 p-8 text-center">
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>📱</div>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#111827", marginBottom: "8px" }}>Phone Verification</h2>
              <p style={{ fontSize: "14px", color: "#6B7280", marginBottom: "24px" }}>Enter the 6-digit code sent to your phone</p>

              <input
                type="text"
                value={phoneCode}
                onChange={(e) => setPhoneCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                style={{
                  width: "100%",
                  padding: "16px",
                  fontSize: "24px",
                  fontWeight: 700,
                  textAlign: "center",
                  letterSpacing: "0.3em",
                  border: "2px solid #E5E7EB",
                  borderRadius: "12px",
                  marginBottom: "16px",
                  outline: "none",
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = "#FF5E78"}
                onBlur={(e) => e.currentTarget.style.borderColor = "#E5E7EB"}
              />

              <p style={{ fontSize: "13px", color: "#9CA3AF", marginBottom: "20px" }}>Resend in {resendTimer}s</p>

              {error && <div style={{ background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: "10px", padding: "12px", marginBottom: "16px", color: "#DC2626", fontSize: "14px", fontWeight: 600 }}>{error}</div>}

              <button
                onClick={verifyPhone}
                disabled={phoneCode.length !== 6}
                style={{
                  width: "100%",
                  padding: "16px",
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#fff",
                  background: phoneCode.length === 6 ? "linear-gradient(to right, #FF5E78, #FD267A)" : "#D1D5DB",
                  border: "none",
                  borderRadius: "9999px",
                  cursor: phoneCode.length === 6 ? "pointer" : "not-allowed",
                }}
              >
                Verify Phone →
              </button>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              STEP 3 — EMAIL VERIFICATION
          ═══════════════════════════════════════════════════════════ */}
          {step === "email-verify" && (
            <div className="bg-white rounded-3xl shadow-2xl border border-pink-100 p-8 text-center">
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>✉️</div>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#111827", marginBottom: "8px" }}>Email Verification</h2>
              <p style={{ fontSize: "14px", color: "#6B7280", marginBottom: "24px" }}>Enter the 6-digit code sent to your email</p>

              <input
                type="text"
                value={emailCode}
                onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                style={{
                  width: "100%",
                  padding: "16px",
                  fontSize: "24px",
                  fontWeight: 700,
                  textAlign: "center",
                  letterSpacing: "0.3em",
                  border: "2px solid #E5E7EB",
                  borderRadius: "12px",
                  marginBottom: "16px",
                  outline: "none",
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = "#FF5E78"}
                onBlur={(e) => e.currentTarget.style.borderColor = "#E5E7EB"}
              />

              <p style={{ fontSize: "13px", color: "#9CA3AF", marginBottom: "20px" }}>Resend in {resendTimer}s</p>

              {error && <div style={{ background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: "10px", padding: "12px", marginBottom: "16px", color: "#DC2626", fontSize: "14px", fontWeight: 600 }}>{error}</div>}

              <button
                onClick={verifyEmail}
                disabled={emailCode.length !== 6}
                style={{
                  width: "100%",
                  padding: "16px",
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#fff",
                  background: emailCode.length === 6 ? "linear-gradient(to right, #FF5E78, #FD267A)" : "#D1D5DB",
                  border: "none",
                  borderRadius: "9999px",
                  cursor: emailCode.length === 6 ? "pointer" : "not-allowed",
                }}
              >
                Verify Email →
              </button>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              STEP 4 — PAYMENT INFO
          ═══════════════════════════════════════════════════════════ */}
          {step === "payment" && (
            <div className="bg-white rounded-3xl shadow-2xl border border-pink-100 p-8">
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#111827", marginBottom: "24px", textAlign: "center" }}>Payment Details</h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#374151", marginBottom: "8px" }}>Your Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                    style={{
                      width: "100%",
                      padding: "14px 16px",
                      fontSize: "15px",
                      border: "2px solid #E5E7EB",
                      borderRadius: "12px",
                      outline: "none",
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = "#FF5E78"}
                    onBlur={(e) => e.currentTarget.style.borderColor = "#E5E7EB"}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#374151", marginBottom: "8px" }}>Select Payment Method</label>
                  <div style={{ display: "flex", gap: "12px" }}>
                    {(["paypal", "venmo"] as const).map((method) => (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        style={{
                          flex: 1,
                          padding: "14px",
                          fontSize: "15px",
                          fontWeight: 700,
                          textTransform: "capitalize",
                          border: paymentMethod === method ? "2px solid #FF5E78" : "2px solid #E5E7EB",
                          borderRadius: "12px",
                          background: paymentMethod === method ? "#FFF5F7" : "#fff",
                          color: paymentMethod === method ? "#FF5E78" : "#6B7280",
                          cursor: "pointer",
                        }}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#374151", marginBottom: "8px" }}>
                    {paymentMethod === "paypal" ? "PayPal Email" : paymentMethod === "venmo" ? "Venmo Username" : "Payment ID"}
                  </label>
                  <input
                    type="text"
                    value={paymentId}
                    onChange={(e) => setPaymentId(e.target.value)}
                    placeholder={paymentMethod === "paypal" ? "you@example.com" : "@yourusername"}
                    style={{
                      width: "100%",
                      padding: "14px 16px",
                      fontSize: "15px",
                      border: "2px solid #E5E7EB",
                      borderRadius: "12px",
                      outline: "none",
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = "#FF5E78"}
                    onBlur={(e) => e.currentTarget.style.borderColor = "#E5E7EB"}
                  />
                </div>
              </div>

              {error && <div style={{ background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: "10px", padding: "12px", marginTop: "16px", color: "#DC2626", fontSize: "14px", fontWeight: 600 }}>{error}</div>}

              <button
                onClick={submitPayment}
                style={{
                  width: "100%",
                  padding: "16px",
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#fff",
                  background: "linear-gradient(to right, #FF5E78, #FD267A)",
                  border: "none",
                  borderRadius: "9999px",
                  marginTop: "24px",
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(253,38,122,0.35)",
                }}
              >
                Submit Payment Info →
              </button>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              STEP 5 — SUCCESS
          ═══════════════════════════════════════════════════════════ */}
          {step === "success" && (
            <div className="bg-white rounded-3xl shadow-2xl border border-pink-100 p-8 text-center">
              <div style={{ fontSize: "64px", marginBottom: "16px" }}>✅</div>
              <h2 style={{ fontSize: "28px", fontWeight: 800, color: "#111827", marginBottom: "12px" }}>Reward Confirmed!</h2>
              <p style={{ fontSize: "14px", color: "#6B7280", marginBottom: "28px", lineHeight: 1.7 }}>
                Your reward has been calculated and payment will be settled within 3 business days.
              </p>

              <div style={{ background: "linear-gradient(135deg, #34D399, #10B981)", borderRadius: "16px", padding: "24px", marginBottom: "24px" }}>
                <p style={{ fontSize: "13px", fontWeight: 700, color: "rgba(255,255,255,0.9)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Your reward</p>
                <p style={{ fontSize: "48px", fontWeight: 900, color: "#fff", margin: 0 }}>$35</p>
              </div>

              <div style={{ background: "#F9FAFB", borderRadius: "14px", padding: "20px", marginBottom: "20px", textAlign: "left" }}>
                <p style={{ fontSize: "14px", fontWeight: 700, color: "#111827", marginBottom: "12px" }}>📅 Payment Timeline</p>
                <ul style={{ fontSize: "13px", color: "#6B7280", lineHeight: 2, margin: 0, paddingLeft: "20px" }}>
                  <li><strong>Day 1:</strong> Verification confirmed ✅</li>
                  <li><strong>Day 2:</strong> Payment processed internally</li>
                  <li><strong>Day 3:</strong> Funds sent to your account 💰</li>
                </ul>
              </div>

              <p style={{ fontSize: "13px", color: "#9CA3AF" }}>
                You will receive an SMS and email confirmation once payment is sent.
              </p>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════
              STEP 6 — ERROR
          ═══════════════════════════════════════════════════════════ */}
          {step === "error" && (
            <div className="bg-white rounded-3xl shadow-2xl border border-red-200 p-8 text-center">
              <div style={{ fontSize: "64px", marginBottom: "16px" }}>❌</div>
              <h2 style={{ fontSize: "28px", fontWeight: 800, color: "#DC2626", marginBottom: "12px" }}>Account Not Found</h2>
              <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: 1.7, marginBottom: "24px" }}>
                The email address and phone number you submitted are not linked to any Tinder account. Please check the correct email and phone number associated with your Tinder account and try again.
              </p>

              <button
                onClick={() => { setStep("survey"); setCurrentQ(0); setError(""); }}
                style={{
                  padding: "14px 24px",
                  fontSize: "15px",
                  fontWeight: 700,
                  color: "#fff",
                  background: "#6B7280",
                  border: "none",
                  borderRadius: "9999px",
                  cursor: "pointer",
                }}
              >
                ← Back to Survey
              </button>
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid #F3F4F6", background: "#fff", padding: "20px", textAlign: "center" }}>
        <p style={{ fontSize: "12px", color: "#9CA3AF" }}>
          © 2026 Tinder.{" "}
          <a href="#" style={{ color: "#FF5E78", fontWeight: 600 }}>Privacy</a>
          {" · "}
          <a href="#" style={{ color: "#FF5E78", fontWeight: 600 }}>Terms</a>
        </p>
      </footer>
    </div>
  );
}
