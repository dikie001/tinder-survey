"use client";

import { getSessionId, setSelectedReward as storeReward, setSelectedLanguage as storeLanguage, getSelectedLanguage, trackSurveyStart, clearSession } from "@/lib/session";
import { getTranslation, type Translation } from "@/lib/translations";
import { Banknote, Crown } from "lucide-react";
import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Header from "./components/Header";
import LanguageModal from "./components/LanguageModal";
import Verification from "./components/Verification";
import SessionMonitor from "./components/SessionMonitor";
import BlockedUser from "./components/BlockedUser";
import Toast from "./components/Toast";

export default function Home() {
  const router = useRouter();
  const [step, setStep] = useState<"landing" | "survey" | "verification-email" | "verification-phone" | "complete" | "blocked">("landing");
  const [selectedReward, setSelectedReward] = useState<"gold" | "cash" | null>("cash");
  const [submitted, setSubmitted] = useState(false);
  const [userVerified, setUserVerified] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [sessionId] = useState(() => getSessionId());
  const [mounted, setMounted] = useState(false);
  const t = useMemo(() => getTranslation(selectedLanguage), [selectedLanguage]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showLoader, setShowLoader] = useState(true);

  // Reset modal state and hydrate language when component mounts
  useEffect(() => {
    setShowLanguageModal(false);
    const savedLanguage = getSelectedLanguage();
    if (savedLanguage && savedLanguage !== "en") {
      setSelectedLanguage(savedLanguage);
    }
    setMounted(true);

    // Check if user is blocked from URL param
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("blocked") === "true") {
      setStep("blocked");
    }

    // Show loader for 2 seconds
    const timer = setTimeout(() => {
      setShowLoader(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleSessionInvalidated = () => {
    // Clear session data
    clearSession();

    // Show toast notification
    setToastMessage("Your session has been invalidated by the administrator. Redirecting to home page...");
    setShowToast(true);

    // Redirect to landing page after 2 seconds using Next.js router
    setTimeout(() => {
      router.push("/");
    }, 2000);
  };

  const handleUserBlocked = () => {
    // Show blocked user page
    setStep("blocked");
  };

  // Animated Counter Component
  const AnimatedCounter = ({ end, suffix = "", duration = 2000 }: { end: number; suffix?: string; duration?: number }) => {
    const [count, setCount] = useState(0);
    const [hasAnimated, setHasAnimated] = useState(false);
    const counterRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            let startTime: number | null = null;
            const animate = (currentTime: number) => {
              if (!startTime) startTime = currentTime;
              const progress = Math.min((currentTime - startTime) / duration, 1);

              // Easing function for smooth animation
              const easeOutQuart = 1 - Math.pow(1 - progress, 4);
              const currentValue = easeOutQuart * end;

              // Handle decimal numbers
              if (end < 10) {
                setCount(Math.round(currentValue * 10) / 10);
              } else {
                setCount(Math.floor(currentValue));
              }

              if (progress < 1) {
                requestAnimationFrame(animate);
              } else {
                setCount(end);
              }
            };
            requestAnimationFrame(animate);
          }
        },
        { threshold: 0.3 }
      );

      if (counterRef.current) {
        observer.observe(counterRef.current);
      }

      return () => observer.disconnect();
    }, [end, duration, hasAnimated]);

    return (
      <div ref={counterRef} className="text-4xl font-extrabold text-[#FF655B] mb-2">
        {count}{suffix}
      </div>
    );
  };

  if (!mounted) {
    return null;
  }

  // Show blocked user page if blocked
  if (step === "blocked") {
    return <BlockedUser />;
  }

  // Tinder-style loading screen with gradient background and breathing animation
  if (showLoader) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[#FD297B] via-[#FF5864] to-[#FF655B] flex items-center justify-center z-50">
        <Image
          src="/flame-icon.svg"
          alt="Tinder"
          width={130}
          height={130}
          className="animate-[pulse_1.5s_ease-in-out_infinite]"
          style={{
            filter: 'drop-shadow(0 10px 40px rgba(255, 255, 255, 0.3))'
          }}
          priority
        />
      </div>
    );
  }

  if (step === "complete" && submitted && userVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col">
        <Header />

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <div className="bg-white rounded-3xl shadow-2xl p-10 text-center border-2 border-pink-100">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-400 to-green-500 rounded-full mb-8 shadow-lg">
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <h1 className="text-5xl font-bold text-gray-900 mb-6 tinder-title">Verified & Complete!</h1>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                Your survey has been submitted and your identity verified!
              </p>
              <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-6 mb-8 border-2 border-yellow-300">
                <div className="text-5xl mb-4">{selectedReward === "gold" ? "👑" : "💰"}</div>
                <h3 className="font-bold text-2xl text-gray-900 mb-2">
                  {selectedReward === "gold" ? "Tinder Gold Activated!" : "$35 Cash Awarded!"}
                </h3>
                <p className="text-gray-600">
                  Check your email for your {selectedReward === "gold" ? "Tinder Gold" : "cash reward"} details!
                </p>
              </div>
              <button
                onClick={() => {
                  setStep("landing");
                  setSelectedReward(null);
                  setSubmitted(false);
                  setUserVerified(false);
                }}
                className="w-full bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-4 rounded-full transition-all shadow-lg hover:shadow-xl text-lg"
              >
                Done
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (step === "verification-email" || step === "verification-phone") {
    return (
      <Verification
        type={step === "verification-email" ? "email" : "phone"}
        onComplete={() => {
          if (step === "verification-email") {
            // After email verification, move to phone verification
            setStep("verification-phone");
          } else {
            // After phone verification, mark as fully verified
            setUserVerified(true);
            setStep("complete");
          }
        }}
        onBack={() => {
          if (step === "verification-phone") {
            setStep("verification-email");
          } else {
            router.push("/survey");
          }
        }}
        selectedReward={selectedReward}
      />
    );
  }

  if (step === "survey") {
    // Redirect to /survey page using Next.js router
    router.push('/survey');
    return null;
  }

  // Landing page
  return (
    <>
      {/* Session Monitor */}
      <SessionMonitor onInvalidated={handleSessionInvalidated} onBlocked={handleUserBlocked} />

      {/* Toast Notification */}
      {showToast && (
        <Toast
          message={toastMessage}
          type="error"
          onClose={() => setShowToast(false)}
          duration={0}
        />
      )}

      {/* Language Modal */}
      <LanguageModal
        isOpen={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onSelect={(code) => {
          // Store language in session storage immediately
          storeLanguage(code);
          setSelectedLanguage(code);

          // Use selected reward or randomly assign if not chosen
          const reward = selectedReward || (Math.random() > 0.5 ? "gold" : "cash");
          setSelectedReward(reward);
          storeReward(reward);

          // Track survey start (don't await - let it happen in background)
          trackSurveyStart(code, reward);

          // Use Next.js router for client-side navigation (modal stays visible)
          router.push('/survey');
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col">
        <Header />

        <main className="flex-1 max-w-4xl mx-auto px-4 py-8 md:py-16">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="inline-block bg-pink-100 text-pink-700 px-4 py-2 rounded-full text-sm font-bold mb-6">
              {t.limitedTime}
            </div>
            <h1 className="font-extrabold text-4xl md:text-6xl lg:text-7xl  text-gray-900 mb-6 ">
              {t.heroTitle1}<br />
              {t.heroTitle2}{" "}
              <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                Gold
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              {t.heroDescription}
            </p>

            {/* Prize Selection - Single Toggle Button */}
            <div className="flex flex-col items-center justify-center mb-8">
              <p className="text-sm text-gray-500 mb-3">{t.tapToSwitch}</p>
              <button
                onClick={() => {
                  const newReward = selectedReward === 'cash' ? 'gold' : 'cash';
                  setSelectedReward(newReward);
                  storeReward(newReward);
                }}
                className={`relative px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 animate-subtle-pulse ${selectedReward === 'gold'
                  ? 'bg-gradient-to-r from-yellow-500 via-amber-500 to-yellow-600 text-white'
                  : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{selectedReward === 'gold' ? '👑' : '💵'}</span>
                  <span>{selectedReward === 'gold' ? t.tinderGold : t.cash}</span>
                </div>

              </button>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => {
                setShowLanguageModal(true);
              }}
              className="w-full max-w-md mx-auto block bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-5 rounded-full text-lg transition-all shadow-xl hover:shadow-2xl hover:scale-105 duration-200"
            >
              {t.startSurvey}
            </button>
          </div>

          {/* Stats Section - "Tinder by the numbers" */}
          <div className="mt-20 mb-16 bg-gray-100 -mx-4 px-4 py-16">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-black text-gray-900 mb-3">
                {t.tinderByNumbers}
              </h2>
              <p className="text-gray-600 text-lg font-normal">
                {t.tinderByNumbersDesc}
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
              {/* 75M+ Active users worldwide */}
              <div className="bg-white rounded-xl p-8 text-center">
                <AnimatedCounter end={75} suffix="M+" duration={2500} />
                <div className="text-sm text-gray-600 leading-tight font-normal whitespace-pre-line">
                  {t.activeUsers}
                </div>
              </div>

              {/* 1.5B Swipes every single day */}
              <div className="bg-white rounded-xl p-8 text-center">
                <AnimatedCounter end={1.5} suffix="B" duration={2500} />
                <div className="text-sm text-gray-600 leading-tight font-normal whitespace-pre-line">
                  {t.swipesDaily}
                </div>
              </div>

              {/* 70M+ Matches made daily */}
              <div className="bg-white rounded-xl p-8 text-center">
                <AnimatedCounter end={70} suffix="M+" duration={2500} />
                <div className="text-sm text-gray-600 leading-tight font-normal whitespace-pre-line">
                  {t.matchesDaily}
                </div>
              </div>

              {/* 190+ Countries available in */}
              <div className="bg-white rounded-xl p-8 text-center">
                <AnimatedCounter end={190} suffix="+" duration={2500} />
                <div className="text-sm text-gray-600 leading-tight font-normal whitespace-pre-line">
                  {t.countries}
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-gray-200 bg-white mt-auto">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 text-center text-sm text-gray-600">
            <p>© 2026 Tinder. <a href="/privacy-policy" className="text-tinder-primary hover:text-pink-700 font-medium">{t.privacyPolicy}</a> • <a href="/terms" className="text-tinder-primary hover:text-pink-700 font-medium">{t.terms}</a></p>
            <p className="mt-2 text-xs text-gray-500">{t.officialSurvey}</p>
          </div>
        </footer>
      </div>
    </>
  );
}