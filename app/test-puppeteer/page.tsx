'use client';

import { useState } from 'react';

export default function PuppeteerTest() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'email' | 'otp' | 'done'>('email');

  const handleSendEmail = async () => {
    if (!email) {
      setError('Please enter email');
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

      if (res.ok) {
        setStep('otp');
        setResult({ type: 'email_sent', data });
      } else {
        setError(data.error || 'Failed to send email');
        setResult({ type: 'error', data });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!email || !otp || otp.length !== 6) {
      setError('Please enter valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/tinder/puppeteer/complete-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, emailOtp: otp })
      });

      const data = await res.json();

      if (data.status === 'INVALID_OTP') {
        setError(data.message);
        setResult({ type: 'error', data });
        setOtp('');
      } else if (data.status === 'SUCCESS') {
        setError('');
        setResult({ type: 'success', data });
        setStep('done');
      } else {
        setError(data.message || 'Verification failed');
        setResult({ type: 'error', data });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-red-600 mb-2">🔥 Tinder Email + OTP Verification</h1>
        <p className="text-gray-600 mb-8">Step-by-step authentication flow</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Controls */}
          <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">

            {/* Progress */}
            <div className="flex items-center justify-between mb-6">
              <div className={`flex items-center ${step === 'email' ? 'text-red-600 font-bold' : step === 'otp' || step === 'done' ? 'text-green-600' : 'text-gray-400'}`}>
                <span className="w-8 h-8 rounded-full bg-current flex items-center justify-center text-white text-sm mr-2">
                  {step !== 'email' ? '✓' : '1'}
                </span>
                Send Email
              </div>
              <div className="flex-1 h-1 bg-gray-300 mx-4"></div>
              <div className={`flex items-center ${step === 'otp' ? 'text-red-600 font-bold' : step === 'done' ? 'text-green-600' : 'text-gray-400'}`}>
                <span className="w-8 h-8 rounded-full bg-current flex items-center justify-center text-white text-sm mr-2">
                  {step === 'done' ? '✓' : '2'}
                </span>
                Verify OTP
              </div>
              <div className="flex-1 h-1 bg-gray-300 mx-4"></div>
              <div className={`flex items-center ${step === 'done' ? 'text-green-600 font-bold' : 'text-gray-400'}`}>
                <span className="w-8 h-8 rounded-full bg-current flex items-center justify-center text-white text-sm mr-2">3</span>
                Done
              </div>
            </div>

            {/* Step 1: Email */}
            {step === 'email' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📧 Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your-email@gmail.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-black"
                  />
                </div>

                <button
                  onClick={handleSendEmail}
                  disabled={loading}
                  className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition"
                >
                  {loading ? '⏳ Sending...' : '📧 Step 1: Send OTP to Email'}
                </button>
              </>
            )}

            {/* Step 2: OTP */}
            {step === 'otp' && (
              <>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-blue-700 text-sm font-semibold">✅ Email sent!</p>
                  <p className="text-blue-600 text-sm mt-1">
                    Check your inbox at <strong>{email}</strong> for the 6-digit OTP code.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🔐 Enter OTP Code
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    autoFocus
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-center text-3xl tracking-widest text-black font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter the 6-digit code from your email</p>
                </div>

                <button
                  onClick={handleVerifyOtp}
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition"
                >
                  {loading ? '⏳ Verifying...' : '✅ Step 2: Verify OTP'}
                </button>

                <button
                  onClick={() => {
                    setStep('email');
                    setEmail('');
                    setOtp('');
                    setError('');
                    setResult(null);
                  }}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-lg transition text-sm"
                >
                  ← Change Email Address
                </button>
              </>
            )}

            {/* Step 3: Success */}
            {step === 'done' && (
              <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6">
                <p className="text-green-700 font-bold text-xl mb-2">🎉 Email Verified!</p>
                <p className="text-green-600 text-sm mb-3">{result?.data?.message}</p>
                <p className="text-gray-600 text-sm">Next step: <strong>{result?.data?.nextStep}</strong></p>

                <button
                  onClick={() => {
                    setStep('email');
                    setEmail('');
                    setOtp('');
                    setResult(null);
                    setError('');
                  }}
                  className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition"
                >
                  🔄 Verify Another Email
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
                <p className="text-red-700 font-semibold">❌ Error</p>
                <p className="text-red-600 text-sm mt-1">{error}</p>
                {step === 'otp' && result?.data?.status === 'INVALID_OTP' && (
                  <p className="text-red-500 text-xs mt-2">⚠️ Double-check the code and try again.</p>
                )}
              </div>
            )}

            {/* Instructions */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs text-gray-600">
              <p className="font-semibold text-gray-700 mb-2 text-sm">📖 How it works:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li><strong>Step 1:</strong> Enter email → Puppeteer opens Tinder and requests OTP</li>
                <li><strong>Step 2:</strong> Check your email inbox → Get 6-digit OTP</li>
                <li><strong>Step 3:</strong> Enter OTP → Puppeteer verifies it automatically</li>
                <li>If valid: Moves to phone verification screen ✅</li>
                <li>If invalid: Shows error and lets you retry ❌</li>
              </ol>
            </div>
          </div>

          {/* Right: Debug */}
          <div className="space-y-6">
            {result?.data?.logs && (
              <div className="bg-gray-900 rounded-lg shadow-lg p-6 max-h-[600px] overflow-y-auto">
                <h2 className="text-lg font-bold text-green-400 mb-4">📋 Logs</h2>
                <div className="space-y-1 text-xs font-mono">
                  {result.data.logs.map((log: string, i: number) => (
                    <div key={i} className={
                      log.includes('❌') || log.includes('ERROR') ? 'text-red-400' :
                        log.includes('✅') ? 'text-green-400' :
                          log.includes('⚠️') ? 'text-yellow-400' :
                            log.includes('🔑') ? 'text-cyan-400' :
                              'text-gray-300'
                    }>
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result?.data?.screenshotB64 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4">📸 Screenshot</h2>
                <img
                  src={`data:image/png;base64,${result.data.screenshotB64}`}
                  alt="Puppeteer screenshot"
                  className="w-full border-2 border-gray-300 rounded"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
