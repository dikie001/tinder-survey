"use client";

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (code: string) => void | Promise<void>;
}

const LANGUAGES = [
  { code: "id", name: "Bahasa Indonesia" },
  { code: "ms", name: "Bahasa Malaysia" },
  { code: "en", name: "English" },
  { code: "fr", name: "Français" },
  { code: "es", name: "Español" },
  { code: "pt", name: "Português" },
  { code: "ar", name: "العربية" },
  { code: "sw", name: "Kiswahili" },
  { code: "ha", name: "Hausa" },
  { code: "yo", name: "Yorùbá" },
];

export default function LanguageModal({ isOpen, onClose, onSelect }: LanguageModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-60  flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Select Language</h2>
            <p className="text-xs text-gray-500 mt-1">Choose your preferred language</p>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Language List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 space-y-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  onSelect(lang.code);
                  onClose();
                }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-gray-200 hover:border-pink-300 hover:bg-pink-50 active:bg-pink-100 transition-all text-left group"
              >
                <span className="font-medium text-gray-900 group-hover:text-pink-600 transition-colors text-sm">
                  {lang.name}
                </span>
                <span className="text-xs text-gray-400 group-hover:text-pink-400 transition-colors font-semibold">
                  {lang.code.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-100 bg-gradient-to-r from-pink-50 to-purple-50">
          <p className="text-xs text-gray-600 text-center">
            Tap on our prefered language
          </p>
        </div>
      </div>
    </div>
  );
}
