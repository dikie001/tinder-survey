"use client";

import { useState } from "react";
import Survey from "./components/Survey";

export default function Home() {
  const [step, setStep] = useState<"landing" | "reward-select" | "survey" | "complete">("landing");
  const [selectedReward, setSelectedReward] = useState<"gold" | "cash" | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (step === "complete" && submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-3xl shadow-2xl p-10 text-center border-2 border-pink-100">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-pink-400 to-pink-500 rounded-full mb-8 shadow-lg">
              <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Perfect!</h1>
            <p className="text-gray-600 mb-8 text-lg">
              Your survey has been submitted. Check your email for your {selectedReward === "gold" ? "Tinder Gold" : "cash reward"} details!
            </p>
            <button
              onClick={() => {
                setStep("landing");
                setSelectedReward(null);
                setSubmitted(false);
              }}
              className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-4 rounded-full transition-all shadow-lg hover:shadow-xl text-lg"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === "survey") {
    return (
      <Survey
        selectedReward={selectedReward}
        onSubmit={() => {
          setSubmitted(true);
          setStep("complete");
        }}
      />
    );
  }

  if (step === "reward-select") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full mb-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">Claim Your Reward</h1>
            <p className="text-gray-600 text-lg">Choose the reward you'd like to claim</p>
          </div>

          <div className="space-y-5">
            {/* Tinder Gold Option */}
            <button
              onClick={() => {
                setSelectedReward("gold");
                setStep("survey");
              }}
              className="w-full p-7 bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300 rounded-3xl hover:shadow-xl transition-all hover:scale-105 group active:scale-95"
            >
              <div className="flex items-center gap-5">
                <div className="text-5xl">👑</div>
                <div className="text-left flex-1">
                  <h3 className="font-bold text-lg text-gray-900 mb-1">Tinder Gold</h3>
                  <p className="text-sm text-gray-600">1 month premium access</p>
                </div>
                <svg className="w-6 h-6 text-yellow-600 group-hover:translate-x-2 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </button>

            {/* Cash Option */}
            <button
              onClick={() => {
                setSelectedReward("cash");
                setStep("survey");
              }}
              className="w-full p-7 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-3xl hover:shadow-xl transition-all hover:scale-105 group active:scale-95"
            >
              <div className="flex items-center gap-5">
                <div className="text-5xl">💰</div>
                <div className="text-left flex-1">
                  <h3 className="font-bold text-lg text-gray-900 mb-1">$25 Cash</h3>
                  <p className="text-sm text-gray-600">Sent to PayPal or Venmo</p>
                </div>
                <svg className="w-6 h-6 text-green-600 group-hover:translate-x-2 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </button>
          </div>

          <p className="text-center text-xs text-gray-500 mt-8 font-medium">
            All rewards verified and sent within 7 business days
          </p>
        </div>
      </div>
    );
  }

  // Landing page
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M24 2C24 2 16 14 16 22C16 28.627 19.582 34 24 34C28.418 34 32 28.627 32 22C32 14 24 2 24 2Z" fill="#FF5E78" />
              <path d="M22 26C22 28.5 22.9 32 24 32C25.1 32 26 28.5 26 26C26 23 24 17 24 17C24 17 22 23 22 26Z" fill="#FF464F" />
            </svg>
            <span className="font-bold text-lg text-gray-900">tinder</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-12 md:py-24">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-block bg-pink-100 text-pink-700 px-4 py-2 rounded-full text-xs font-bold mb-8 tracking-wide uppercase">
            ✨ LIMITED — VERIFIED USERS ONLY
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Your Tinder Story<br />
            <span className="bg-gradient-to-r from-pink-500 to-orange-500 bg-clip-text text-transparent">Earns You Gold.</span>
          </h1>

          <p className="text-xl text-gray-600 max-w-xl mx-auto mb-12 leading-relaxed">
            Tell us about your real Tinder experience. Answer all 8 questions — multiple choice, typed answers, and more — and claim your free Tinder Gold or $25 cash.
          </p>
        </div>

        {/* Prize Selection Preview */}
        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 mb-8 border-2 border-pink-100">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">YOUR PRIZE — TAP TO CHOOSE</h2>
            <p className="text-gray-600 text-sm">Pick your reward and complete the survey</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300 rounded-2xl p-6 text-center">
              <div className="text-5xl mb-3">👑</div>
              <div className="font-bold text-lg text-gray-900 mb-1">Tinder Gold</div>
              <div className="text-xs text-gray-600 mb-2">or</div>
              <div className="text-base font-medium text-gray-700">💰 $25 Cash</div>
            </div>
            <div className="flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={() => setStep("reward-select")}
          className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-4 rounded-full text-lg transition-all shadow-xl hover:shadow-2xl mb-8"
        >
          Start Survey → Claim Reward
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
          <p>© 2026 Tinder. <a href="#" className="text-pink-600 hover:text-pink-700 font-medium">Privacy Policy</a> • <a href="#" className="text-pink-600 hover:text-pink-700 font-medium">Terms</a></p>
          <p className="mt-2 text-xs text-gray-500">This is an official Tinder survey. Your data is secure and will not be shared.</p>
        </div>
      </footer>
    </div>
  );
}
