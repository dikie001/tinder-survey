"use client";

import { useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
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

  const validateCurrentQuestion = (): boolean => {
    const newErrors: Record<string, string> = {};
    const field = currentQuestion.field;

    if (currentQuestion.type === "multiple-choice") {
      if (!data[field as keyof SurveyData]) {
        newErrors[field] = "Please choose an answer to continue.";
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
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center px-3 sm:px-4 py-8 sm:py-12">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-200">
            {/* Dotted Progress Indicator */}
            <div className="px-6 sm:px-8 pt-6 flex items-center justify-center gap-2">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-full transition-all duration-300 ${i < currentStep + 1
                    ? "bg-pink-500 w-3 h-3"
                    : "bg-gray-300 w-2 h-2"
                    }`}
                />
              ))}
            </div>

            {/* Question Container */}
            <div className="px-6 sm:px-8 lg:px-10 py-8 sm:py-10">
              {/* Question Meta */}
              <div className="mb-6">
                <div className="text-xs sm:text-sm font-black text-gray-600 tracking-widest mb-2">
                  <span className="text-pink-500">QUESTION {String(currentStep + 1).padStart(2, "0")} / 0{totalSteps}</span>
                  <span className="text-gray-400 ml-2 sm:ml-3">
                    {currentQuestion.type === "multiple-choice"
                      ? "MULTIPLE CHOICE"
                      : currentQuestion.type === "text"
                        ? "TEXT INPUT"
                        : currentQuestion.type === "slider"
                          ? "SLIDER"
                          : currentQuestion.type === "multi-select"
                            ? "MULTI-SELECT"
                            : "FINAL OPEN TEXT"}
                  </span>
                </div>
              </div>

              {/* Question Title - Bold black heading like in screenshot */}
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 mb-2 leading-tight" style={{ fontFamily: "var(--font-rubik)", fontWeight: 800, letterSpacing: "-0.5px" }}>
                {currentQuestion.title}
              </h2>

              {/* Question Description */}
              {currentQuestion.description && (
                <p className="text-gray-600 text-base sm:text-lg mb-8 leading-relaxed">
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
                <div className="text-pink-600 text-sm mb-6 font-bold">
                  {errors[currentQuestion.field]}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-3 sm:gap-4">
                <button
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  className="flex-1 px-4 sm:px-6 py-3.5 border-2 border-gray-300 text-gray-700 font-bold rounded-full hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 text-sm sm:text-base"
                >
                  ← Back
                </button>
                <button
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className="flex-1 px-4 sm:px-6 py-3.5 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 text-white font-bold rounded-full transition-all duration-200 text-sm sm:text-base"
                >
                  {isSubmitting
                    ? "Submitting..."
                    : currentStep === totalSteps - 1
                      ? "Submit →"
                      : "Next →"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
