"use client";

import { useState, useMemo } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Question from "./Question";
import { SurveyData, getTranslatedQuestions } from "./questions";
import { getTranslation } from "@/lib/translations";
import { getSelectedLanguage } from "@/lib/session";

interface SurveyProps {
  onSubmit: (data: SurveyData) => void;
  selectedReward: "gold" | "cash" | null;
}

export default function Survey({ onSubmit, selectedReward }: SurveyProps) {
  const selectedLanguage = useMemo(() => getSelectedLanguage() || "en", []);
  const t = useMemo(() => getTranslation(selectedLanguage), [selectedLanguage]);
  const QUESTIONS = useMemo(() => getTranslatedQuestions(t), [t]);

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
  const progressPercentage = ((currentStep + 1) / totalSteps) * 100;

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
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        handleSubmit();
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setErrors({});
      window.scrollTo({ top: 0, behavior: "smooth" });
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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 py-8 md:py-12">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border-2 border-pink-100">
            {/* Progress Bar */}
            <div className="h-1 bg-gray-200">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-pink-600 transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            {/* Question Container */}
            <div className="px-6 md:px-8 py-8 md:py-10">
              {/* Question Meta */}
              <div className="mb-6">
                <div className="text-xs font-bold text-gray-600 tracking-widest mb-2 uppercase">
                  <span className="text-pink-600">Question {String(currentStep + 1).padStart(2, "0")} / 0{totalSteps}</span>
                  <span className="text-gray-400 ml-3">
                    {currentQuestion.type === "multiple-choice"
                      ? "MULTIPLE CHOICE"
                      : currentQuestion.type === "text"
                        ? "TEXT INPUT"
                        : currentQuestion.type === "slider"
                          ? "SLIDER"
                          : currentQuestion.type === "multi-select"
                            ? "MULTI-SELECT"
                            : "— FINAL OPEN TEXT"}
                  </span>
                </div>
              </div>

              {/* Question Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 leading-tight">
                {currentQuestion.title}
              </h2>

              {/* Question Description */}
              {currentQuestion.description && (
                <p className="text-gray-600 text-base mb-8 leading-relaxed">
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
                <div className="bg-pink-50 border-l-4 border-pink-500 text-pink-700 text-sm font-medium p-4 mb-6 rounded">
                  {errors[currentQuestion.field]}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handlePrevious}
                  disabled={currentStep === 0}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-bold rounded-full hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 text-base"
                >
                  ← Back
                </button>
                <button
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 disabled:from-pink-300 disabled:to-pink-300 text-white font-bold rounded-full transition-all duration-200 text-base shadow-lg hover:shadow-xl"
                >
                  {isSubmitting
                    ? "Submitting..."
                    : currentStep === totalSteps - 1
                      ? "Submit & Claim Prize"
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
