"use client";

import { useState } from "react";
import Survey from "./components/Survey";

export default function Home() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-md p-6 text-center border border-gray-200">
          <div className="mb-4">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-pink-50 rounded-full mb-4">
              <svg
                className="w-7 h-7 text-pink-500"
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
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Thank you!
            </h1>
            <p className="text-gray-600 leading-relaxed text-sm">
              Your feedback has been submitted successfully. We appreciate your insights.
            </p>
          </div>
          <button
            onClick={() => setSubmitted(false)}
            className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold py-2.5 rounded-full transition-colors text-sm"
          >
            Start Another Survey
          </button>
        </div>
      </div>
    );
  }

  return <Survey onSubmit={() => setSubmitted(true)} />;
}
