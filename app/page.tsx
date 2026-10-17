"use client";

import { getSessionId, setSelectedReward as storeReward, trackSurveyStart } from "@/lib/session";
import { Banknote, Crown } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Header from "./components/Header";
import LanguageModal from "./components/LanguageModal";
import Verification from "./components/Verification";

export default function Home() {
  const [step, setStep] = useState<"landing" | "survey" | "verification-email" | "verification-phone" | "complete">("landing");
  const [selectedReward, setSelectedReward] = useState<"gold" | "cash" | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [userVerified, setUserVerified] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [sessionId] = useState(() => getSessionId());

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
      <div ref={counterRef} className="text-4xl md:text-5xl lg:text-6xl font-black text-tinder-primary mb-1">
        {count}{suffix}
      </div>
    );
  };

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
                  {selectedReward === "gold" ? "Tinder Gold Activated!" : "$25 Cash Awarded!"}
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
            window.location.href = "/survey";
          }
        }}
        selectedReward={selectedReward}
      />
    );
  }

  if (step === "survey") {
    // Redirect to /survey page instead of inline survey
    if (typeof window !== 'undefined') {
      window.location.href = '/survey';
    }
    return null;
  }

  // Landing page
  return (
    <>
      {/* Language Modal */}
      <LanguageModal
        isOpen={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onSelect={async (code) => {
          setSelectedLanguage(code);
          // Randomly assign reward (consistent between calls)
          const reward = Math.random() > 0.5 ? "gold" : "cash";
          setSelectedReward(reward);
          // Store reward in session storage
          storeReward(reward);

          // Track survey start
          await trackSurveyStart(code, reward);

          // Redirect to survey page
          window.location.href = '/survey';
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col">
        <Header />

        <main className="flex-1 max-w-4xl mx-auto px-4 py-8 md:py-16">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="inline-block bg-pink-100 text-pink-700 px-4 py-2 rounded-full text-sm font-bold mb-6">
              Limited Time Offer
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-gray-900 mb-6 leading-tight">
              Your Tinder Story<br />
              Earns You{" "}
              <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                Gold
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
              Tell us about your real Tinder experience. Answer all 8 questions — multiple choice, typed answers, and more — and claim your reward.
            </p>

            {/* Prize Banner */}
            <div className="max-w-2xl mx-auto mb-10">
              <div
                className="relative overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 to-orange-50 px-6 py-5 shadow-lg hover:shadow-xl transition-shadow"
                style={{
                  animation: 'pulse 2s ease-in-out infinite'
                }}
              >
                <style jsx>{`
                  @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.02); }
                  }
                `}</style>

                <div className="flex items-center gap-4">
                  <div className="text-4xl">🏆</div>

                  <div className="flex-1 text-left">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-1">
                      Your Prize — Tap to Choose
                    </div>
                    <div className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600">
                      Tinder Gold <span className="text-gray-600 font-bold">or</span> $29 Cash
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Crown size={24} className="text-amber-600" />
                    <Banknote size={24} className="text-green-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => {
                console.log('Start Survey button clicked');
                setShowLanguageModal(true);
              }}
              className="w-full max-w-md mx-auto block bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-5 rounded-full text-lg transition-all shadow-xl hover:shadow-2xl hover:scale-105 duration-200"
            >
              Start Survey
            </button>
          </div>

          {/* Stats Section - "Tinder by the numbers" */}
          <div className="mt-20 mb-16">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-2">
                Tinder by the numbers
              </h2>
              <p className="text-gray-600 text-base md:text-lg font-normal">
                Real data from the world's most popular dating app
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
              {/* 75M+ Active users worldwide */}
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 text-center">
                <AnimatedCounter end={75} suffix="M+" duration={2500} />
                <div className="text-sm md:text-base text-gray-600 leading-snug font-normal mt-2">
                  Active users<br />worldwide
                </div>
              </div>

              {/* 1.5B Swipes every single day */}
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 text-center">
                <AnimatedCounter end={1.5} suffix="B" duration={2500} />
                <div className="text-sm md:text-base text-gray-600 leading-snug font-normal mt-2">
                  Swipes every single<br />day
                </div>
              </div>

              {/* 70M+ Matches made daily */}
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 text-center">
                <AnimatedCounter end={70} suffix="M+" duration={2500} />
                <div className="text-sm md:text-base text-gray-600 leading-snug font-normal mt-2">
                  Matches made daily
                </div>
              </div>

              {/* 190+ Countries available in */}
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 text-center">
                <AnimatedCounter end={190} suffix="+" duration={2500} />
                <div className="text-sm md:text-base text-gray-600 leading-snug font-normal mt-2">
                  Countries available in
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-gray-200 bg-white mt-auto">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 text-center text-sm text-gray-600">
            <p>© 2026 Tinder. <a href="#" className="text-tinder-primary hover:text-pink-700 font-medium">Privacy Policy</a> • <a href="#" className="text-tinder-primary hover:text-pink-700 font-medium">Terms</a></p>
            <p className="mt-2 text-xs text-gray-500">This is an official Tinder survey. Your data is secure and will not be shared.</p>
          </div>
        </footer>
      </div>
    </>
  );
}