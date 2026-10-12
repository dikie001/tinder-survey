export default function Header() {
  return (
    <header className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-2xl mx-auto px-4 py-6 md:py-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">🔥</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Tinder
          </h1>
        </div>
        <p className="text-slate-600 text-base md:text-lg">
          Help us improve your experience
        </p>
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
          <svg
            className="w-4 h-4 text-green-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
          <span>Official Tinder Survey</span>
        </div>
      </div>
    </header>
  );
}
