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
            className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 font-medium text-base ${value === option
              ? "border-pink-500 bg-pink-50 shadow-sm"
              : "border-gray-200 bg-white hover:border-gray-300"
              }`}
          >
            <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${value === option
              ? "border-pink-500 bg-pink-500"
              : "border-gray-400 bg-transparent"
              }`}>
              {value === option && (
                <div className="w-2 h-2 bg-white rounded-full"></div>
              )}
            </div>
            <span className={value === option ? "text-gray-900" : "text-gray-700"}>{option}</span>
          </button>
        ))}
      </div>
    );
  }

  if (question.type === "text") {
    const charLength = (value || "").length;
    const isValid = charLength >= 5;
    return (
      <div>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your answer here..."
          className={`w-full px-5 py-4 border-2 rounded-xl text-base focus:outline-none transition-colors font-medium ${error || !isValid && value
            ? "border-pink-300 focus:border-pink-500 bg-pink-50"
            : "border-gray-300 focus:border-pink-500 bg-white"
            }`}
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-gray-500 text-sm">
            Minimum 5 characters
          </span>
          <div className="flex items-center gap-2">
            {isValid && (
              <span className="text-green-500 text-lg">✅</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (question.type === "text-long") {
    const charLength = (value || "").length;
    const isValid = charLength >= 20;
    return (
      <div>
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your detailed answer here..."
          rows={6}
          className={`w-full px-5 py-4 border-2 rounded-xl text-base focus:outline-none transition-colors font-medium resize-none ${error || !isValid && value
            ? "border-pink-300 focus:border-pink-500 bg-pink-50"
            : "border-gray-300 focus:border-pink-500 bg-white"
            }`}
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-gray-500 text-sm">
            Minimum 20 characters
          </span>
          <span
            className={`text-sm font-medium ${isValid ? "text-green-600" : "text-gray-500"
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

    const labels: Record<number, string> = {
      1: "Very unhappy",
      10: "Love it",
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <input
              type="range"
              min="1"
              max="10"
              value={val}
              onChange={(e) => onChange(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-300 rounded-full appearance-none cursor-pointer accent-pink-500 slider"
            />
            <div className="flex justify-between mt-2">
              <span className="text-xs font-semibold text-gray-600">😞 1 — Very unhappy</span>
              <span className="text-xs font-semibold text-gray-600">😍 10 — Love it</span>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl p-6 text-center border-2 border-pink-100">
          <div className="text-5xl mb-3">{emojiMap[val]}</div>
          <div className="text-4xl font-bold text-gray-900 mb-2">
            {val}
          </div>
          <div className="text-sm text-gray-600 font-semibold">
            {val === 1 && "Very unhappy"}
            {val === 2 && "😞 Unhappy"}
            {val === 3 && "😕 Unhappy"}
            {val === 4 && "😕 Okay"}
            {val === 5 && "😐 Neutral"}
            {val === 6 && "😐 Good"}
            {val === 7 && "🙂 Good"}
            {val === 8 && "🙂 Happy"}
            {val === 9 && "😊 Very happy"}
            {val === 10 && "Love it"}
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
            className={`w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 font-medium text-base ${(value || []).includes(option)
              ? "border-pink-500 bg-pink-50 shadow-sm"
              : "border-gray-200 bg-white hover:border-gray-300"
              }`}
          >
            <div className={`flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${(value || []).includes(option)
              ? "border-pink-500 bg-pink-500"
              : "border-gray-400 bg-transparent"
              }`}>
              {(value || []).includes(option) && (
                <span className="text-white text-sm font-bold">✓</span>
              )}
            </div>
            <span className={(value || []).includes(option) ? "text-gray-900" : "text-gray-700"}>{option}</span>
          </button>
        ))}
      </div>
    );
  }

  return null;
}
