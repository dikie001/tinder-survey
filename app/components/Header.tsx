export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3.5">
        <div className="flex items-center gap-2 mb-1">
          {/* Tinder Flame Logo */}
          <svg
            width="28"
            height="28"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="flex-shrink-0"
          >
            <path
              d="M24 2C24 2 16 14 16 22C16 28.627 19.582 34 24 34C28.418 34 32 28.627 32 22C32 14 24 2 24 2Z"
              fill="#FF5E78"
            />
            <path
              d="M22 26C22 28.5 22.9 32 24 32C25.1 32 26 28.5 26 26C26 23 24 17 24 17C24 17 22 23 22 26Z"
              fill="#FF464F"
            />
          </svg>

          <h1 className="text-xl font-bold text-gray-900">
            tinder
          </h1>
        </div>
        <p className="text-gray-600 text-xs font-medium ml-8">
          Help us improve your experience
        </p>
      </div>
    </header>
  );
}
