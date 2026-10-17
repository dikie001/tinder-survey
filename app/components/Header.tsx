"use client";

import Link from "next/link";
import Image from "next/image";

export default function Header() {
  return (
    <header className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            {/* Tinder Logo */}
            <Image
              src="/tinder.png"
              alt="Tinder Logo"
              width={32}
              height={32}
              className="flex-shrink-0"
            />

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