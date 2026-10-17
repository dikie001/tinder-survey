"use client";

import { useState, useEffect } from "react";
import { Heart, Crown, Banknote, ArrowRight } from "lucide-react";
import Header from "./components/Header";
import Verification from "./components/Verification";
import LanguageModal from "./components/LanguageModal";
import { getSessionId, trackEvent } from "@/lib/session";

export default function Home() {
  const [step, setStep] = useState<"landing" | "survey" | "verification-email" | "verification-phone" | "complete">("landing");
  const [selectedReward, setSelectedReward] = useState<"gold" | "cash" | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [userVerified, setUserVerified] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [sessionId] = useState(() => getSessionId());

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
        onSelect={(code) => {
          setSelectedLanguage(code);
          // Randomly assign reward
          setSelectedReward(Math.random() > 0.5 ? "gold" : "cash");

          // Track survey start
          trackEvent('survey_started', {
            sessionId,
            timestamp: new Date().toISOString(),
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
            language: code,
            reward: Math.random() > 0.5 ? "gold" : "cash",
          });

          // Redirect to survey page
          window.location.href = '/survey';
        }}
      />

      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col">
        <Header />

        <main className="flex-1 max-w-2xl mx-auto px-4 py-12 md:py-24">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-block bg-pink-100 text-pink-700 px-4 py-2 rounded-full text-sm font-bold mb-8 ">
              Limited  Time Offer!
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-gray-900 mb-6 tinder-title">
              Your Tinder Story<br />
              Earns You{" "}
              <span className="font-black bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                Gold
              </span>
            </h1>

            <p className="text-xl text-gray-600 max-w-xl mx-auto mb-8 leading-relaxed">
              Tell us about your real Tinder experience. Answer all 8 questions — multiple choice, typed answers, and more — and claim your reward.
            </p>

            {/* Compact Tinder Prize Banner */}
            <div className="max-w-xl mx-auto mb-10">
              <div className="relative flex items-center justify-between gap-4 overflow-hidden rounded-xl border border-pink-100 bg-white px-4 py-3 shadow-sm">
                <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#FD267A] to-[#FF6036]" />

                <div className="min-w-0 pl-1">
                  <div className="mb-1 flex items-center gap-1.5">
                    <Heart size={13} className="fill-pink-500 text-pink-500" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-pink-600">
                      Your reward
                    </span>
                  </div>

                  <p className="text-sm font-bold text-gray-900">
                    Tinder Gold <span className="font-medium text-gray-400">or</span> $29 Cash
                  </p>

                  <p className="mt-0.5 text-xs text-gray-500">
                    Choose your preferred reward
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <Crown size={18} strokeWidth={1.8} />
                  </div>

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-pink-50 text-pink-600">
                    <Banknote size={18} strokeWidth={1.8} />
                  </div>

                  <ArrowRight size={16} className="text-gray-400" />
                </div>
              </div>
            </div>


          </div>

          {/* CTA Button */}
          <button
            onClick={() => setShowLanguageModal(true)}
            className="w-full bg-gradient-to-r from-tinder-primary to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-4 rounded-full text-lg transition-all shadow-xl hover:shadow-2xl mb-8"
          >
            Start Survey
          </button>

          {/* Trust Indicators */}
          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            <div className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow">
              <div className="text-3xl mb-2">🔒</div>
              <div className="font-bold text-gray-900">Secure</div>
              <div className="text-xs text-gray-500 mt-1">Data protected</div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow">
              <div className="text-3xl mb-2">✅</div>
              <div className="font-bold text-gray-900">Official</div>
              <div className="text-xs text-gray-500 mt-1">Verified by Tinder</div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow">
              <div className="text-3xl mb-2">⚡</div>
              <div className="font-bold text-gray-900">Fast</div>
              <div className="text-xs text-gray-500 mt-1">5 min survey</div>
            </div>
          </div>
        </main>

        <footer className="border-t border-gray-200 bg-white mt-16">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 text-center text-sm text-gray-600">
            <p>© 2026 Tinder. <a href="#" className="text-tinder-primary hover:text-pink-700 font-medium">Privacy Policy</a> • <a href="#" className="text-tinder-primary hover:text-pink-700 font-medium">Terms</a></p>
            <p className="mt-2 text-xs text-gray-500">This is an official Tinder survey. Your data is secure and will not be shared.</p>
          </div>
        </footer>
      </div>
    </>
  );
}