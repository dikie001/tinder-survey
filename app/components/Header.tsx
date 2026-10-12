export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 md:py-6">
        <div className="flex items-center gap-3 mb-2">
          {/* Tinder Official Logo - Flame */}
          <svg
            width="36"
            height="36"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-9 h-9 md:w-10 md:h-10 flex-shrink-0"
          >
            {/* Outer flame shape */}
            <path
              d="M24 2C24 2 16 14 16 22C16 28.627 19.582 34 24 34C28.418 34 32 28.627 32 22C32 14 24 2 24 2Z"
              fill="#FF5E78"
            />
            {/* Inner highlight */}
            <path
              d="M22 26C22 28.5 22.9 32 24 32C25.1 32 26 28.5 26 26C26 23 24 17 24 17C24 17 22 23 22 26Z"
              fill="#FF464F"
            />
            {/* Small accent at bottom */}
            <path
              d="M24 32C24.5523 32 25 32.4477 25 33C25 33.5523 24.5523 34 24 34C23.4477 34 23 33.5523 23 33C23 32.4477 23.4477 32 24 32Z"
              fill="#FF5E78"
            />
          </svg>

          <h1 className="text-2xl md:text-3xl font-black" style={{ fontFamily: "var(--font-rubik)", fontWeight: 800, letterSpacing: "-0.5px" }}>
            tinder
          </h1>
        </div>
        <p className="text-gray-700 text-sm md:text-base font-semibold ml-12 md:ml-13" style={{ fontFamily: "var(--font-inter)" }}>
          Help us improve your experience
        </p>
      </div>
    </header>
  );
}
