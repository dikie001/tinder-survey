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
          <div className="bg-white rounded-3xl shadow-xl p-8 text-center border-2 border-pink-100">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-pink-400 to-pink-500 rounded-full mb-6">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Perfect!</h1>
            <p className="text-gray-600 mb-6">
              Your survey has been submitted. Check your email for your {selectedReward === "gold" ? "Tinder Gold" : "cash reward"} details!
            </p>
            <button
              onClick={() => {
                setStep("landing");
                setSelectedReward(null);
                setSubmitted(false);
              }}
              className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-3 rounded-full transition-all"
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
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Claim Your Reward</h1>
            <p className="text-gray-600">Choose the reward you'd like to claim</p>
          </div>

          <div className="space-y-4">
            {/* Tinder Gold Option */}
            <button
              onClick={() => {
                setSelectedReward("gold");
                setStep("survey");
              }}
              className="w-full p-6 bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300 rounded-2xl hover:shadow-lg transition-all hover:scale-102 group"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">👑</div>
                <div className="text-left flex-1">
                  <h3 className="font-bold text-lg text-gray-900">Tinder Gold</h3>
                  <p className="text-sm text-gray-600">1 month premium access</p>
                </div>
                <svg className="w-6 h-6 text-yellow-600 group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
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
              className="w-full p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-2xl hover:shadow-lg transition-all hover:scale-102 group"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">💰</div>
                <div className="text-left flex-1">
                  <h3 className="font-bold text-lg text-gray-900">$25 Cash</h3>
                  <p className="text-sm text-gray-600">Sent to PayPal or Venmo</p>
                </div>
                <svg className="w-6 h-6 text-green-600 group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </button>
          </div>

          <p className="text-center text-xs text-gray-500 mt-6">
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

      <main className="max-w-2xl mx-auto px-4 py-12 md:py-20">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-block bg-pink-100 text-pink-700 px-4 py-2 rounded-full text-xs font-semibold mb-6">
            ✨ LIMITED — VERIFIED USERS ONLY
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
            Your Tinder Story<br />
            <span className="bg-gradient-to-r from-pink-500 to-orange-500 bg-clip-text text-transparent">Earns You Gold.</span>
          </h1>

          <p className="text-lg text-gray-600 max-w-xl mx-auto mb-8">
            Tell us about your real Tinder experience. Answer all 8 questions — multiple choice, typed answers, and more — and claim your free Tinder Gold or $25 cash.
          </p>
        </div>

        {/* Prize Selection Preview */}
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-8 border-2 border-pink-100">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">YOUR PRIZE — TAP TO CHOOSE</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-300 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">👑</div>
              <div className="font-bold text-gray-900">Tinder Gold</div>
              <div className="text-xs text-gray-600">or</div>
              <div className="text-sm text-gray-700">💰 $25 Cash</div>
            </div>
            <div className="flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={() => setStep("reward-select")}
          className="w-full bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white font-bold py-4 rounded-full text-lg transition-all shadow-lg hover:shadow-xl mb-6"
        >
          Start Survey → Claim Reward
        </button>

        {/* Trust Indicators */}
        <div className="grid grid-cols-3 gap-3 text-center text-sm">
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-xl mb-1">🔒</div>
            <div className="font-semibold text-gray-900">Secure</div>
            <div className="text-xs text-gray-500">Data protected</div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-xl mb-1">✅</div>
            <div className="font-semibold text-gray-900">Official</div>
            <div className="text-xs text-gray-500">Verified by Tinder</div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-100">
            <div className="text-xl mb-1">⚡</div>
            <div className="font-semibold text-gray-900">Fast</div>
            <div className="text-xs text-gray-500">5 min survey</div>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-200 bg-gray-50 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-xs text-gray-600">
          <p>© 2026 Tinder. <a href="#" className="hover:text-gray-900">Privacy Policy</a> • <a href="#" className="hover:text-gray-900">Terms</a></p>
          <p className="mt-2">This is an official Tinder survey. Your data is secure and will not be shared.</p>
        </div>
      </footer>
    </div>
  );
}
