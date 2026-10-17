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
              width="36"
              height="36"
              viewBox="0 0 512 512"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M256 50C256 50 190 200 190 330C190 420 215 480 256 480C297 480 322 420 322 330C322 200 256 50 256 50Z"
                fill="#FF5E7E"
              />
              <path
                d="M320 200C320 120 360 50 420 50C480 50 520 120 520 200C520 300 480 420 420 460C360 500 330 500 320 460C310 420 320 300 320 200Z"
                fill="#FF5E7E"
              />
              <path
                d="M192 200C192 120 152 50 92 50C32 50 -8 120 -8 200C-8 300 32 420 92 460C152 500 182 500 192 460C202 420 192 300 192 200Z"
                fill="#FF5E7E"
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