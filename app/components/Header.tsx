"use client";

import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            {/* Tinder Flame Logo */}
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M12 2C12 2 6 10 6 16C6 20.4 8.2 24 12 24C15.8 24 18 20.4 18 16C18 10 12 2 12 2Z"
                fill="#FF5E78"
              />
              <path
                d="M16 10C16 6.5 17.5 3 20 3C22.5 3 24 6.5 24 10C24 14.5 22 19 20 21C18 23 17 23 16 21C15 19 16 14.5 16 10Z"
                fill="#FF5E78"
                opacity="0.9"
              />
              <path
                d="M8 10C8 6.5 6.5 3 4 3C1.5 3 0 6.5 0 10C0 14.5 2 19 4 21C6 23 7 23 8 21C9 19 8 14.5 8 10Z"
                fill="#FF5E78"
                opacity="0.9"
              />
            </svg>

            <h1 className="text-2xl font-bold text-gray-900 tinder-title">
              tinder
            </h1>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/help"
              className="text-gray-600 hover:text-gray-900 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Help
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}