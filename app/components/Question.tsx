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
      <div className="space-y-2">
        {question.options?.map((option, index) => (
          <button
            key={index}
            onClick={() => onChange(option)}
            className={`w-full text-left px-4 py-2.5 rounded-lg border-2 transition-all duration-200 flex items-center gap-3 font-medium text-sm text-gray-700 ${value === option
                ? "border-pink-500 bg-pink-50"
                : "border-gray-300 bg-gray-50 hover:border-gray-400"
              }`}
          >
            <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${value === option
                ? "border-pink-500 bg-pink-500"
                : "border-gray-400"
              }`}>
              {value === option && (
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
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
          className={`w-full px-3.5 py-2.5 border-2 rounded-lg text-sm focus:outline-none transition-colors font-medium ${error
              ? "border-pink-300 focus:border-pink-500 bg-pink-50"
              : "border-gray-300 focus:border-pink-500"
            }`}
        />
        <div className="flex items-center justify-between mt-2">
          <span className="text-gray-500 text-xs">
            Minimum 5 characters
          </span>
          <div className="flex items-center gap-1">
            {charLength >= 5 && (
              <span className="text-green-500 text-xs">✅</span>
            )}
            <span
              className={`text-xs font-medium ${charLength >= 5 ? "text-green-600" : "text-gray-500"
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
          rows={5}
          className={`w-full px-3.5 py-2.5 border-2 rounded-lg text-sm focus:outline-none transition-colors font-medium resize-none ${error
              ? "border-pink-300 focus:border-pink-500 bg-pink-50"
              : "border-gray-300 focus:border-pink-500"
            }`}
        />
        <div className="flex items-center justify-between mt-2">
          <span className="text-gray-500 text-xs">
            Minimum 20 characters
          </span>
          <span
            className={`text-xs font-medium ${charLength >= 20 ? "text-green-600" : "text-gray-500"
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
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-gray-600 w-6">1</span>
          <input
            type="range"
            min="1"
            max="10"
            value={val}
            onChange={(e) => onChange(parseInt(e.target.value))}
            className="flex-1 h-1.5 bg-gray-300 rounded-full appearance-none cursor-pointer accent-pink-500 slider"
          />
          <span className="text-xs font-bold text-gray-600 w-6">10</span>
        </div>
        <div className="text-center">
          <div className="text-3xl mb-2">{emojiMap[val]}</div>
          <div className="text-2xl font-bold text-gray-900">
            {val}
          </div>
          <div className="text-xs text-gray-500 font-semibold mt-1">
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
      <div className="space-y-2">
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
            className={`w-full text-left px-4 py-2.5 rounded-lg border-2 transition-all duration-200 flex items-center gap-3 font-medium text-sm text-gray-700 ${(value || []).includes(option)
                ? "border-pink-500 bg-pink-50"
                : "border-gray-300 bg-gray-50 hover:border-gray-400"
              }`}
          >
            <div className={`flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${(value || []).includes(option)
                ? "border-pink-500 bg-pink-500"
                : "border-gray-400"
              }`}>
              {(value || []).includes(option) && (
                <span className="text-white text-xs font-bold">✓</span>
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
