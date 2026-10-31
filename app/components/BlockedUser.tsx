"use client";

import Image from "next/image";

export default function BlockedUser() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-10 text-center border-2 border-red-200">
          {/* Warning Icon */}
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-red-500 to-red-600 rounded-full mb-8 shadow-lg">
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>

          {/* Main Message */}
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Access Restricted</h1>

          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 mb-8">
            <p className="text-gray-700 text-lg font-semibold mb-2">
              🚫 Your access to this site has been restricted
            </p>
            <p className="text-gray-600 text-sm">
              We detected suspicious activity on your account and have temporarily blocked access as a safety measure.
            </p>
          </div>

          {/* Details */}
          <div className="space-y-4 mb-8">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Reason for restriction</p>
              <p className="text-gray-900 font-semibold">Suspicious Activity Detected</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Blocked by</p>
              <p className="text-gray-900 font-semibold">Tinder Safety Team</p>
            </div>
          </div>

          {/* Footer Message */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-xs text-gray-600 leading-relaxed">
              If you believe this is a mistake, please contact our support team for assistance.
            </p>
          </div>

          {/* Tinder Logo */}
          <Image
            src="/tinder.png"
            alt="Tinder"
            width={40}
            height={40}
            className="mx-auto mb-4 opacity-50"
          />

          <p className="text-xs text-gray-500">Tinder Safety - © 2026</p>
        </div>
      </div>
    </div>
  );
}
