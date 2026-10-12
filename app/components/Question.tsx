"use client";

import { Question as QuestionType } from "./questions";

interface QuestionProps {
  question: QuestionType;
  value: any;
  onChange: (value: any) => void;
  error?: string;
}

export default function Question({
  question,
  value,
  onChange,
  error,
}: QuestionProps) {
  if (question.type === "multiple-choice") {
    return (
      <div className="space-y-3">
        {question.options?.map((option, index) => (
          <button
            key={index}
            onClick={() => onChange(option)}
            className={`w-full text-left px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 font-semibold text-gray-700 ${value === option
              ? "border-pink-500 bg-pink-50"
              : "border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100"
              }`}
          >
            <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${value === option
              ? "border-pink-500 bg-pink-500"
              : "border-gray-400"
              }`}>
              {value === option && (
                <div className="w-2 h-2 bg-white rounded-full"></div>
              )}
            </div>
            <span>{option}</span>
          </button>
        ))}
      </div>
    );
  }

  if (question.type === "text") {
    const charLength = (value || "").length;
    return (
      <div>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your answer here..."
          className={`w-full px-4 sm:px-5 py-3.5 sm:py-4 border-2 rounded-xl text-base focus:outline-none transition-colors font-medium ${error
            ? "border-pink-300 focus:border-pink-500 bg-pink-50"
            : "border-gray-300 focus:border-pink-500"
            }`}
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-gray-500 text-xs sm:text-sm">
            Minimum 5 characters
          </span>
          <div className="flex items-center gap-1.5">
            {charLength >= 5 && (
              <span className="text-green-500">✅</span>
            )}
            <span
              className={`text-xs sm:text-sm font-medium ${charLength >= 5 ? "text-green-600" : "text-gray-500"
                }`}
            >
              {charLength} / 5
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (question.type === "text-long") {
    const charLength = (value || "").length;
    return (
      <div>
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your detailed answer here..."
          rows={6}
          className={`w-full px-4 sm:px-5 py-3.5 sm:py-4 border-2 rounded-xl text-base focus:outline-none transition-colors font-medium resize-none ${error
            ? "border-pink-300 focus:border-pink-500 bg-pink-50"
            : "border-gray-300 focus:border-pink-500"
            }`}
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-gray-500 text-xs sm:text-sm">
            Minimum 20 characters
          </span>
          <span
            className={`text-xs sm:text-sm font-medium ${charLength >= 20 ? "text-green-600" : "text-gray-500"
              }`}
          >
            {charLength} / 20
          </span>
        </div>
      </div>
    );
  }

  if (question.type === "slider") {
    const val = value || 5;
    const emojiMap: Record<number, string> = {
      1: "😞",
      2: "😞",
      3: "😕",
      4: "😕",
      5: "😐",
      6: "😐",
      7: "🙂",
      8: "🙂",
      9: "😊",
      10: "😍",
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold text-gray-600 w-8">1</span>
          <input
            type="range"
            min="1"
            max="10"
            value={val}
            onChange={(e) => onChange(parseInt(e.target.value))}
            className="flex-1 h-2 bg-gray-300 rounded-full appearance-none cursor-pointer accent-pink-500 slider"
          />
          <span className="text-sm font-bold text-gray-600 w-8">10</span>
        </div>
        <div className="text-center">
          <div className="text-5xl md:text-6xl mb-3">{emojiMap[val]}</div>
          <div className="text-3xl md:text-4xl font-black text-gray-900" style={{ fontFamily: "var(--font-rubik)", fontWeight: 800, letterSpacing: "-0.5px" }}>
            {val}
          </div>
          <div className="text-sm text-gray-500 font-semibold mt-2">
            {val === 1 && "Very unhappy"}
            {val <= 3 && val !== 1 && "Unhappy"}
            {val === 5 && "Neutral"}
            {val > 5 && val < 10 && "Happy"}
            {val === 10 && "Love it!"}
          </div>
        </div>
      </div>
    );
  }

  if (question.type === "multi-select") {
    return (
      <div className="space-y-3">
        {question.options?.map((option, index) => (
          <button
            key={index}
            onClick={() => {
              if ((value || []).includes(option)) {
                onChange((value || []).filter((v: string) => v !== option));
              } else {
                onChange([...(value || []), option]);
              }
            }}
            className={`w-full text-left px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 font-semibold text-gray-700 ${(value || []).includes(option)
              ? "border-pink-500 bg-pink-50"
              : "border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100"
              }`}
          >
            <div className={`flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${(value || []).includes(option)
              ? "border-pink-500 bg-pink-500"
              : "border-gray-400"
              }`}>
              {(value || []).includes(option) && (
                <span className="text-white font-bold text-sm">✓</span>
              )}
            </div>
            <span>{option}</span>
          </button>
        ))}
      </div>
    );
  }

  return null;
}
