"use client";

import { useState } from "react";

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (code: string) => void;
}

const LANGUAGES = [
  { code: "id", name: "Bahasa Indonesia", flag: "🇮🇩" },
  { code: "ms", name: "Bahasa Malaysia", flag: "🇲🇾" },
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "pt", name: "Português", flag: "🇵🇹" },
  { code: "ar", name: "العربية", flag: "🇸🇦" },
  { code: "sw", name: "Kiswahili", flag: "🇰🇪" },
  { code: "ha", name: "Hausa", flag: "🇳🇬" },
  { code: "yo", name: "Yorùbá", flag: "🇳🇬" },
];

export default function LanguageModal({ isOpen, onClose, onSelect }: LanguageModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLang, setSelectedLang] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLanguageSelect = (code: string) => {
    setSelectedLang(code);
    setIsLoading(true);
    // Don't close modal - let the redirect happen with loader showing
    onSelect(code);
  };

  return (
    <div
      className="fixed inset-0 z-60  flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={!isLoading ? onClose : undefined}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[90vh] overflow-hidden flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-700 font-semibold text-center mb-1">Loading survey...</p>
            <p className="text-gray-500 text-sm">Please wait</p>
          </div>
        )}

        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Select Language</h2>
            <p className="text-xs text-gray-500 mt-1">Choose your preferred language</p>
          </div>
          {!isLoading && (
            <button
              onClick={onClose}
              className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Language List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 space-y-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageSelect(lang.code)}
                disabled={isLoading}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border border-gray-200 hover:border-pink-300 hover:bg-pink-50 active:bg-pink-100 transition-all text-left group ${isLoading ? 'opacity-50 cursor-not-allowed' : ''
                  } ${selectedLang === lang.code ? 'border-pink-500 bg-pink-50' : ''}`}
              >
                <span className="font-medium text-gray-900 group-hover:text-pink-600 transition-colors text-sm">
                  {lang.name}
                </span>
                {/* Show flag on mobile, code on desktop */}
                <span className="md:hidden text-2xl ml-3" role="img" aria-label={`${lang.name} flag`}>
                  {lang.flag}
                </span>
                <span className="hidden md:inline text-xs text-gray-400 group-hover:text-pink-400 transition-colors font-semibold">
                  {lang.code.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-100 bg-gradient-to-r from-pink-50 to-purple-50">
          <p className="text-xs text-gray-600 text-center">
            Tap on your preferred language
          </p>
        </div>
      </div>
    </div>
  );
}
