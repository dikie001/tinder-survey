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
          <label
            key={index}
            className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
              value === option
                ? "border-red-500 bg-red-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <input
              type="radio"
              name={question.field}
              value={option}
              checked={value === option}
              onChange={(e) => onChange(e.target.value)}
              className="w-5 h-5 text-red-500 cursor-pointer"
            />
            <span className="ml-3 text-slate-700 font-medium">{option}</span>
          </label>
        ))}
      </div>
    );
  }

  if (question.type === "text") {
    return (
      <div>
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your answer here..."
          className={`w-full px-4 py-3 border-2 rounded-lg text-base focus:outline-none transition-colors ${
            error
              ? "border-red-300 focus:border-red-500"
              : "border-slate-200 focus:border-red-500"
          }`}
        />
        <div className="flex justify-between mt-2">
          <span className="text-slate-500 text-sm">
            Minimum 5 characters
          </span>
          <span
            className={`text-sm font-medium ${
              (value || "").length >= 5 ? "text-green-600" : "text-slate-500"
            }`}
          >
            {(value || "").length} / 5
          </span>
        </div>
      </div>
    );
  }

  if (question.type === "text-long") {
    return (
      <div>
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your detailed answer here..."
          rows={6}
          className={`w-full px-4 py-3 border-2 rounded-lg text-base focus:outline-none transition-colors resize-none ${
            error
              ? "border-red-300 focus:border-red-500"
              : "border-slate-200 focus:border-red-500"
          }`}
        />
        <div className="flex justify-between mt-2">
          <span className="text-slate-500 text-sm">
            Minimum 20 characters
          </span>
          <span
            className={`text-sm font-medium ${
              (value || "").length >= 20 ? "text-green-600" : "text-slate-500"
            }`}
          >
            {(value || "").length} / 20
          </span>
        </div>
      </div>
    );
  }

  if (question.type === "slider") {
    return (
      <div className="space-y-6">
        <input
          type="range"
          min="1"
          max="10"
          value={value || 5}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-500"
        />
        <div className="flex justify-between text-sm text-slate-600 font-medium">
          <div className="text-center flex-1">
            <div className="text-2xl mb-1">😞</div>
            <div>1 — Very unhappy</div>
          </div>
          <div className="text-center flex-1">
            <div className="text-2xl mb-1">😐</div>
            <div className="text-slate-500">{value || 5}</div>
            <div className="text-slate-500 text-xs">
              {value === 5 ? "Neutral" : ""}
            </div>
          </div>
          <div className="text-center flex-1">
            <div className="text-2xl mb-1">😍</div>
            <div>10 — Love it</div>
          </div>
        </div>
      </div>
    );
  }

  if (question.type === "multi-select") {
    return (
      <div className="space-y-3">
        {question.options?.map((option, index) => (
          <label
            key={index}
            className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
              (value || []).includes(option)
                ? "border-red-500 bg-red-50"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <input
              type="checkbox"
              name={question.field}
              value={option}
              checked={(value || []).includes(option)}
              onChange={(e) => {
                if (e.target.checked) {
                  onChange([...(value || []), option]);
                } else {
                  onChange((value || []).filter((v: string) => v !== option));
                }
              }}
              className="w-5 h-5 text-red-500 rounded cursor-pointer"
            />
            <span className="ml-3 text-slate-700 font-medium">{option}</span>
          </label>
        ))}
      </div>
    );
  }

  return null;
}
