export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 md:py-6">
        <div className="flex items-center gap-2.5 mb-1.5">
          {/* Tinder Flame */}
          <div className="flex-shrink-0">
            <svg
              width="32"
              height="32"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-8 h-8 md:w-9 md:h-9"
            >
              <path
                d="M20 4C20 4 14 12 14 18C14 22.4183 16.9 26 20 26C23.1 26 26 22.4183 26 18C26 12 20 4 20 4Z"
                fill="#FF5E78"
              />
              <path
                d="M18.5 22C18.5 24 19 26 20 26C21 26 21.5 24 21.5 22C21.5 20 20 16.5 20 16.5C20 16.5 18.5 20 18.5 22Z"
                fill="#FF4A6E"
              />
            </svg>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900">
            Tinder
          </h1>
        </div>
        <p className="text-gray-700 text-sm md:text-base font-semibold ml-10 md:ml-11">
          Help us improve your experience
        </p>
      </div>
    </header>
  );
}
