"use client";

import { useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import ProgressBar from "./ProgressBar";
import Question from "./Question";
import { SurveyData, QUESTIONS } from "./questions";

interface SurveyProps {
  onSubmit: (data: SurveyData) => void;
}

export default function Survey({ onSubmit }: SurveyProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<SurveyData>({
    q1_duration: "",
    q2_profile_first: "",
    q3_satisfaction: 5,
    q4_opening_message: "",
    q5_features_used: [],
    q6_tip: "",
    q7_annoyance: "",
    q8_change: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = QUESTIONS[currentStep];
  const totalSteps = QUESTIONS.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const validateCurrentQuestion = (): boolean => {
    const newErrors: Record<string, string> = {};
    const field = currentQuestion.field;

    if (currentQuestion.type === "multiple-choice") {
      if (!data[field as keyof SurveyData]) {
        newErrors[field] = "Please select an option to continue.";
      }
    } else if (currentQuestion.type === "text") {
      const value = (data[field as keyof SurveyData] as string) || "";
      if (value.trim().length < 5) {
        newErrors[field] = "Please type at least 5 characters to continue.";
      }
    } else if (currentQuestion.type === "text-long") {
      const value = (data[field as keyof SurveyData] as string) || "";
      if (value.trim().length < 20) {
        newErrors[field] = "Please write at least 20 characters to continue.";
      }
    } else if (currentQuestion.type === "multi-select") {
      const value = (data[field as keyof SurveyData] as string[]) || [];
      if (value.length === 0) {
        newErrors[field] = "Please select at least one option.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateCurrentQuestion()) {
      if (currentStep < totalSteps - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        handleSubmit();
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setErrors({});
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        onSubmit(data);
      } else {
        alert("There was an error submitting the survey. Please try again.");
      }
    } catch (error) {
      alert("There was an error submitting the survey. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDataChange = (field: keyof SurveyData, value: any) => {
    setData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error for this field when user starts typing/changing
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Progress Bar */}
            <ProgressBar progress={progress} />

            {/* Question Container */}
            <div className="p-8 md:p-12">
              {/* Question Number and Type */}
              <div className="flex items-center gap-3 mb-6">
                <span className="inline-block bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                  Question {currentStep + 1} / {totalSteps}
                </span>
                <span className="text-slate-500 text-sm font-medium">
                  {currentQuestion.type === "multiple-choice"
                    ? "Multiple choice"
                    : currentQuestion.type === "text"
                    ? "Text input"
                    : currentQuestion.type === "slider"
                    ? "Slider"
                    : currentQuestion.type === "multi-select"
                    ? "Multi-select"
                    : "Final Open text"}
                </span>
              </div>

              {/* Question Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
                {currentQuestion.title}
              </h2>

              {/* Question Description */}
              {currentQuestion.description && (
                <p className="text-slate-600 text-base md:text-lg mb-8">
                  {currentQuestion.description}
                </p>
              )}

              {/* Question Component */}
              <div className="mb-8">
                <Question
                  question={currentQuestion}
                  value={data[currentQuestion.field as keyof SurveyData]}
                  onChange={(value) =>
                    handleDataChange(currentQuestion.field as keyof SurveyData, value)
                  }
                  error={errors[currentQuestion.field] || ""}
                />
              </div>

              {/* Error Message */}
              {errors[currentQuestion.field] && (
                <div className="flex items-center gap-2 text-red-600 text-sm mb-6 bg-red-50 p-3 rounded-lg">
                  <svg
                    className="w-5 h-5 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors[currentQuestion.field]}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  className="flex-1 px-6 py-3 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-600 disabled:bg-red-400 text-white font-semibold rounded-lg transition-colors"
                >
                  {isSubmitting
                    ? "Submitting..."
                    : currentStep === totalSteps - 1
                    ? "Submit"
                    : "Next"}
                </button>
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 shadow text-center">
              <div className="text-2xl mb-2">🔒</div>
              <p className="text-sm text-slate-600 font-semibold">
                Secure & Encrypted
              </p>
              <p className="text-xs text-slate-500">Your data is protected</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow text-center">
              <div className="text-2xl mb-2">✅</div>
              <p className="text-sm text-slate-600 font-semibold">
                Official Tinder
              </p>
              <p className="text-xs text-slate-500">Verified survey</p>
            </div>
            <div className="bg-white rounded-lg p-4 shadow text-center">
              <div className="text-2xl mb-2">📊</div>
              <p className="text-sm text-slate-600 font-semibold">
                Your Feedback Matters
              </p>
              <p className="text-xs text-slate-500">Shapes our product</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
