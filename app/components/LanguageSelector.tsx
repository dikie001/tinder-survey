"use client";

import { useState, useEffect } from "react";

const languages = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "pt", name: "Português", flag: "🇵🇹" },
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "nl", name: "Nederlands", flag: "🇳🇱" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "zh", name: "中文", flag: "🇨🇳" },
  { code: "ru", name: "Русский", flag: "🇷🇺" },
  { code: "ar", name: "العربية", flag: "🇸🇦" },
  { code: "tr", name: "Türkçe", flag: "🇹🇷" },
];

export default function LanguageSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(languages[0]);

  const toggleDropdown = () => setIsOpen(!isOpen);
  const selectLanguage = (lang: typeof languages[0]) => {
    setSelectedLanguage(lang);
    setIsOpen(false);
    // Update URL locale parameter
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('locale', lang.code);
      window.history.pushState({}, '', url);
    }

    // In a real Tinder implementation, this would:
    // 1. Update API calls with locale parameter
    // 2. Possibly reload content with new language
    // 3. Update UI text translations
    console.log(`[TINDER] Language changed to: ${lang.name} (${lang.code})`);

    // Show language change confirmation
    alert(`Language changed to ${lang.name}. In a full implementation, the survey text would update.`);
  };

  // Check for locale in URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const locale = urlParams.get('locale');
      if (locale) {
        const lang = languages.find(l => l.code === locale);
        if (lang) {
          setSelectedLanguage(lang);
        }
      }
    }
  }, []);

  return (
    <div className="relative inline-block">
      <button
        onClick={toggleDropdown}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300"
        aria-label="Select language"
        aria-expanded={isOpen}
      >
        <span className="text-lg">{selectedLanguage.flag}</span>
        <span className="font-semibold">{selectedLanguage.code.toUpperCase()}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-300 z-50 overflow-hidden">
            <div className="p-3 border-b border-gray-200">
              <p className="text-sm font-semibold text-gray-700">Select Language</p>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => selectLanguage(lang)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${selectedLanguage.code === lang.code ? "bg-tinder-primary/10 text-tinder-primary" : "text-gray-700"
                    }`}
                  aria-current={selectedLanguage.code === lang.code ? "true" : "false"}
                >
                  <span className="text-xl flex-shrink-0" aria-hidden="true">{lang.flag}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{lang.name}</div>
                    <div className="text-xs text-gray-500 truncate">{lang.code.toUpperCase()}</div>
                  </div>
                  {selectedLanguage.code === lang.code && (
                    <svg className="w-4 h-4 text-tinder-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
            <div className="p-3 border-t border-gray-200 bg-gray-50">
              <p className="text-xs text-gray-500 text-center">
                Changes apply to survey content
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}