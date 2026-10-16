'use client';

import { useState } from 'react';

export default function PuppeteerTest() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleSendEmail = async () => {
    if (!email) {
      setError('Please enter an email');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/tinder/puppeteer/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send email');
        setResult({ type: 'error', data }); // Show error details
      } else {
        setResult({ type: 'email', data });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!email || !otp) {
      setError('Please enter email and OTP');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/tinder/puppeteer/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to verify OTP');
        setResult({ type: 'error', data }); // Show error details
      } else {
        setResult({ type: 'otp', data });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-red-600 mb-2">🔥 Puppeteer Tinder Auth - FULL DEBUG</h1>
        <p className="text-gray-600 mb-8">See every step, every button click, every screenshot</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Controls */}
          <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your-email@gmail.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-black"
              />
            </div>

            {/* Send Email Button */}
            <button
              onClick={handleSendEmail}
              disabled={loading}
              className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition"
            >
              {loading ? '⏳ Loading...' : '📧 Step 1: Send Email OTP'}
            </button>

            {/* OTP Input */}
            {result?.type === 'email' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">OTP Code (6 digits)</label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-center text-2xl tracking-widest text-black"
                />
                <p className="text-sm text-gray-500 mt-2">Check your email for the OTP code</p>
              </div>
            )}

            {/* Verify OTP Button */}
            {result?.type === 'email' && (
              <button
                onClick={handleVerifyOtp}
                disabled={loading || otp.length !== 6}
                className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition"
              >
                {loading ? '⏳ Verifying...' : '✅ Step 2: Verify OTP'}
              </button>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700 font-semibold">❌ Error</p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
              </div>
            )}

            {/* Info Box */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-600">
              <p className="font-semibold text-gray-700 mb-2">How it works:</p>
              <ol className="list-decimal list-inside space-y-1 text-xs">
                <li>Enter your email and click "Send Email OTP"</li>
                <li>Puppeteer automates: Create account → Log in with email → Enter email → Click Next</li>
                <li>You'll receive an OTP code in your email</li>
                <li>Paste the OTP and click "Verify OTP"</li>
                <li>Puppeteer enters the OTP and completes authentication</li>
              </ol>
            </div>
          </div>

          {/* Right: Debug Output */}
          <div className="space-y-6">
            {/* Logs */}
            {result?.data?.logs && (
              <div className="bg-gray-900 rounded-lg shadow-lg p-6">
                <h2 className="text-lg font-bold text-green-400 mb-4">📋 Execution Logs</h2>
                <div className="space-y-1 text-xs font-mono text-green-300 max-h-96 overflow-y-auto">
                  {result.data.logs.map((log: string, i: number) => (
                    <div key={i} className={
                      log.includes('❌') ? 'text-red-400' :
                        log.includes('✅') ? 'text-green-400' :
                          log.includes('⚠️') ? 'text-yellow-400' :
                            'text-gray-300'
                    }>
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Screenshot */}
            {result?.data?.screenshotB64 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4">📸 Final Screenshot</h2>
                <img
                  src={`data:image/png;base64,${result.data.screenshotB64}`}
                  alt="Puppeteer screenshot"
                  className="w-full border border-gray-300 rounded"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Final URL: <span className="font-mono">{result.data.finalUrl}</span>
                </p>
              </div>
            )}

            {/* Full JSON Response */}
            {result && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-700 font-semibold mb-2">📦 Full Response</p>
                <pre className="text-xs overflow-auto bg-white p-3 rounded border border-blue-100 text-black max-h-64">
                  {JSON.stringify(result.data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
