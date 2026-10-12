"use client";

import { useState } from "react";
import Survey from "./components/Survey";

export default function Home() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Thank you!
            </h1>
            <p className="text-slate-600">
              Your feedback has been submitted successfully. We really appreciate your insights—they help us make Tinder better for everyone.
            </p>
          </div>
          <button
            onClick={() => setSubmitted(false)}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            Start Another Survey
          </button>
        </div>
      </div>
    );
  }

  return <Survey onSubmit={() => setSubmitted(true)} />;
}
