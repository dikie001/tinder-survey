"use client";

import { useState } from "react";

export default function TelegramStatus() {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const testConnection = async () => {
    setTesting(true);
    setResult(null);

    try {
      const response = await fetch('/api/telegram/test');
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        error: 'Network error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border-2 border-blue-100">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            📱 Telegram Bot Status
          </h1>
          <p className="text-gray-600 mb-8">
            Test your Telegram bot configuration and receive notifications
          </p>

          <div className="space-y-6">
            {/* Configuration Check */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Configuration
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Bot Token</span>
                  <span className="text-sm font-mono bg-gray-200 px-3 py-1 rounded">
                    {process.env.NEXT_PUBLIC_TELEGRAM_CONFIGURED === 'true' ? '✅ Set' : '❌ Not set'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Chat ID</span>
                  <span className="text-sm font-mono bg-gray-200 px-3 py-1 rounded">
                    {process.env.NEXT_PUBLIC_TELEGRAM_CONFIGURED === 'true' ? '✅ Set' : '❌ Not set'}
                  </span>
                </div>
              </div>
            </div>

            {/* Test Button */}
            <button
              onClick={testConnection}
              disabled={testing}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-4 rounded-xl transition-all text-lg shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
            >
              {testing ? (
                <>
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  🧪 Send Test Message
                </>
              )}
            </button>

            {/* Result Display */}
            {result && (
              <div
                className={`rounded-xl p-6 border-2 ${
                  result.success
                    ? 'bg-green-50 border-green-300'
                    : 'bg-red-50 border-red-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl">
                    {result.success ? '✅' : '❌'}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg mb-2">
                      {result.success ? 'Success!' : 'Error'}
                    </h3>
                    <p className="text-gray-700 mb-3">{result.message}</p>
                    {result.error && (
                      <div className="bg-white rounded-lg p-3 mb-3">
                        <p className="text-sm font-mono text-red-600">
                          {result.error}
                        </p>
                      </div>
                    )}
                    {result.chatId && (
                      <p className="text-sm text-gray-600">
                        Chat ID: <code className="bg-white px-2 py-1 rounded">{result.chatId}</code>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Setup Instructions */}
            <div className="bg-yellow-50 rounded-xl p-6 border-2 border-yellow-300">
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                <span>📚</span>
                <span>Setup Instructions</span>
              </h3>
              <ol className="space-y-2 text-sm text-gray-700 list-decimal list-inside">
                <li>Create a bot via <strong>@BotFather</strong> on Telegram</li>
                <li>Get your Chat ID from <strong>@userinfobot</strong></li>
                <li>Add credentials to <code className="bg-white px-2 py-1 rounded">.env.local</code>:</li>
              </ol>
              <div className="mt-3 bg-gray-900 text-green-400 rounded-lg p-4 font-mono text-xs overflow-x-auto">
                TELEGRAM_BOT_TOKEN=your-bot-token-here<br />
                TELEGRAM_CHAT_ID=your-chat-id-here
              </div>
              <div className="mt-4 flex gap-3">
                <a
                  href="/TELEGRAM_QUICKSTART.md"
                  target="_blank"
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
                >
                  <span>📄</span>
                  <span>Quick Start Guide</span>
                </a>
                <span className="text-gray-400">•</span>
                <a
                  href="/TELEGRAM_SETUP.md"
                  target="_blank"
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
                >
                  <span>📖</span>
                  <span>Full Documentation</span>
                </a>
              </div>
            </div>

            {/* What Gets Tracked */}
            <div className="bg-purple-50 rounded-xl p-6 border-2 border-purple-300">
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                <span>📊</span>
                <span>What Gets Tracked</span>
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-xl">🔔</span>
                  <div>
                    <strong>Survey Started</strong>
                    <p className="text-gray-600">Session ID, reward type, language</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xl">📧</span>
                  <div>
                    <strong>Email Entered</strong>
                    <p className="text-gray-600">Email address + OTP code</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xl">✅</span>
                  <div>
                    <strong>Email Verified</strong>
                    <p className="text-gray-600">Confirmation of successful verification</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xl">📱</span>
                  <div>
                    <strong>Phone Entered</strong>
                    <p className="text-gray-600">Phone number + SMS OTP code</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xl">✅</span>
                  <div>
                    <strong>Phone Verified</strong>
                    <p className="text-gray-600">Confirmation of successful verification</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xl">🎉</span>
                  <div>
                    <strong>Survey Completed</strong>
                    <p className="text-gray-600">Full session summary</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <a
                href="/"
                className="flex-1 text-center px-6 py-3 border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all"
              >
                ← Back to Survey
              </a>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 text-center px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300 transition-all"
              >
                🔄 Refresh
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
