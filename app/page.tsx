"use client";

import { useState } from "react";
import Survey from "./components/Survey";

export default function Home() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-lg p-8 md:p-10 text-center">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-full mb-6">
              <svg
                className="w-8 h-8 text-pink-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-4xl font-black text-gray-900 mb-2" style={{ fontFamily: "var(--font-rubik)", fontWeight: 800, letterSpacing: "-0.5px" }}>
              Thank you!
            </h1>
            <p className="text-gray-600 leading-relaxed text-lg">
              Your feedback has been submitted successfully. We really appreciate your insights—they help us make Tinder better for everyone.
            </p>
          </div>
          <button
            onClick={() => setSubmitted(false)}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3.5 rounded-full transition-colors duration-200 text-lg"
          >
            Start Another Survey
          </button>
        </div>
      </div>
    );
  }

  return <Survey onSubmit={() => setSubmitted(true)} />;
}
