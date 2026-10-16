"use client";

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (code: string) => void;
}

const LANGUAGES = [
  { code: "id", name: "Bahasa Indonesia", flagCode: "ID" },
  { code: "ms", name: "Bahasa Malaysia", flagCode: "MY" },
  { code: "en", name: "English", flagCode: "GB" },
  { code: "fr", name: "Français", flagCode: "FR" },
  { code: "es", name: "Español", flagCode: "ES" },
  { code: "pt", name: "Português", flagCode: "BR" },
  { code: "ar", name: "العربية", flagCode: "SA" },
  { code: "sw", name: "Kiswahili", flagCode: "KE" },
  { code: "ha", name: "Hausa", flagCode: "NG" },
  { code: "yo", name: "Yorùbá", flagCode: "NG" },
];

export default function LanguageModal({ isOpen, onClose, onSelect }: LanguageModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold text-gray-900">Choose Your Language</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-sm text-gray-500">Select the language you'd like to use for this survey</p>
        </div>

        {/* Language Grid */}
        <div className="p-6 overflow-y-auto max-h-[calc(85vh-140px)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  onSelect(lang.code);
                  onClose();
                }}
                className="flex items-center gap-3 p-4 rounded-xl border-2 border-gray-200 hover:border-pink-300 hover:bg-pink-50 transition-all text-left group"
              >
                {/* Flag code - visible on mobile, hidden on desktop */}
                <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-gray-100 rounded-lg font-bold text-gray-700 text-sm sm:hidden">
                  {lang.flagCode}
                </div>
                {/* Full flag + name on desktop */}
                <div className="hidden sm:flex flex-shrink-0 w-10 h-10 items-center justify-center bg-gray-100 rounded-lg font-bold text-gray-700 text-sm">
                  {lang.flagCode}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 group-hover:text-pink-600 transition-colors truncate">
                    {lang.name}
                  </p>
                </div>
                <svg className="w-5 h-5 text-gray-300 group-hover:text-pink-500 transition-colors flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 text-center">
          <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
            <span>👆</span>
            <span>Tap a language to continue</span>
          </p>
        </div>
      </div>
    </div>
  );
}
