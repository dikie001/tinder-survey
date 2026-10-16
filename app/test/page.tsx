"use client";

import { useState } from "react";

type Step = "email" | "email-otp" | "phone" | "phone-otp" | "complete";

export default function TestTinderEndpoint() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [decoded, setDecoded] = useState<any>(null);

  // Decode protobuf hex response
  const decodeResponse = async (hex: string) => {
    try {
      const res = await fetch("/api/tinder/real/decode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hex }),
      });
      const data = await res.json();
      setDecoded(data);

      // Auto-extract refresh token if found
      if (data.parsed?.refresh_token) {
        setRefreshToken(data.parsed.refresh_token);
      }

      // Also check in nested field_6_message.field_1_string (from email submission response)
      if (data.parsed?.field_6_message?.field_1_string) {
        const tokenStr = data.parsed.field_6_message.field_1_string;
        // Remove leading \n if present
        const cleanToken = tokenStr.startsWith('\n') ? tokenStr.substring(1) : tokenStr;
        if (cleanToken.includes('.') && cleanToken.split('.').length === 3) {
          setRefreshToken(cleanToken);
        }
      }

      return data;
    } catch (err) {
      console.error("Failed to decode:", err);
      return null;
    }
  };

  // Step 1: Send email
  const sendEmail = async () => {
    setLoading(true);
    setResponse(null);
    setDecoded(null);
    try {
      const res = await fetch("/api/tinder/real/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setResponse(data);

      if (data.status === 200 && data.body?.hex) {
        await decodeResponse(data.body.hex);
        setStep("email-otp");
      }
    } catch (err) {
      setResponse({ error: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify email OTP
  const verifyEmailOtp = async () => {
    setLoading(true);
    setResponse(null);
    setDecoded(null);
    try {
      const res = await fetch("/api/tinder/real/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otp: emailOtp,
          email: email, // Include email like real Tinder does
          refreshToken: refreshToken || undefined
        }),
      });
      const data = await res.json();
      setResponse(data);

      if (data.status === 200 && data.body?.hex) {
        await decodeResponse(data.body.hex);
        setStep("phone");
      }
    } catch (err) {
      setResponse({ error: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Send phone
  const sendPhone = async () => {
    setLoading(true);
    setResponse(null);
    setDecoded(null);
    try {
      const res = await fetch("/api/tinder/real/send-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          refreshToken: refreshToken || undefined
        }),
      });
      const data = await res.json();
      setResponse(data);

      if (data.status === 200 && data.body?.hex) {
        await decodeResponse(data.body.hex);
        setStep("phone-otp");
      }
    } catch (err) {
      setResponse({ error: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  // Step 4: Verify phone OTP
  const verifyPhoneOtp = async () => {
    setLoading(true);
    setResponse(null);
    setDecoded(null);
    try {
      const res = await fetch("/api/tinder/real/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otp: phoneOtp,
          phone,
          refreshToken: refreshToken || undefined
        }),
      });
      const data = await res.json();
      setResponse(data);

      if (data.status === 200 && data.body?.hex) {
        const decoded = await decodeResponse(data.body.hex);
        if (decoded?.parsed?.auth_token) {
          setAuthToken(decoded.parsed.auth_token);
        }
        setStep("complete");
      }
    } catch (err) {
      setResponse({ error: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep("email");
    setEmail("");
    setEmailOtp("");
    setPhone("");
    setPhoneOtp("");
    setRefreshToken("");
    setAuthToken("");
    setResponse(null);
    setDecoded(null);
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Tinder Auth Flow</h1>
        <p className="text-gray-400 mb-8">Complete authentication flow: Email → Email OTP → Phone → Phone OTP</p>

        {/* Progress Steps */}
        <div className="flex items-center mb-8 text-sm overflow-x-auto">
          <div className={`px-3 py-1 rounded whitespace-nowrap ${step === "email" ? "bg-blue-600" : step !== "email" ? "bg-green-600" : "bg-gray-700"}`}>
            1. Email
          </div>
          <div className="w-8 h-0.5 bg-gray-700 mx-2" />
          <div className={`px-3 py-1 rounded whitespace-nowrap ${step === "email-otp" ? "bg-blue-600" : step === "phone" || step === "phone-otp" || step === "complete" ? "bg-green-600" : "bg-gray-700"}`}>
            2. Email OTP
          </div>
          <div className="w-8 h-0.5 bg-gray-700 mx-2" />
          <div className={`px-3 py-1 rounded whitespace-nowrap ${step === "phone" ? "bg-blue-600" : step === "phone-otp" || step === "complete" ? "bg-green-600" : "bg-gray-700"}`}>
            3. Phone
          </div>
          <div className="w-8 h-0.5 bg-gray-700 mx-2" />
          <div className={`px-3 py-1 rounded whitespace-nowrap ${step === "phone-otp" ? "bg-blue-600" : step === "complete" ? "bg-green-600" : "bg-gray-700"}`}>
            4. Phone OTP
          </div>
          <div className="w-8 h-0.5 bg-gray-700 mx-2" />
          <div className={`px-3 py-1 rounded whitespace-nowrap ${step === "complete" ? "bg-green-600" : "bg-gray-700"}`}>
            ✓ Complete
          </div>
        </div>

        {/* Refresh Token Display */}
        {refreshToken && (
          <div className="bg-blue-900 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-300">Refresh Token (auto-extracted):</p>
            <p className="text-xs font-mono break-all">{refreshToken}</p>
          </div>
        )}

        {/* Step 1: Email */}
        {step === "email" && (
          <div className="bg-gray-900 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Step 1: Enter Email</h2>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded mb-4"
            />
            <button
              onClick={sendEmail}
              disabled={loading || !email}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded font-bold"
            >
              {loading ? "Sending..." : "Send Email OTP"}
            </button>
          </div>
        )}

        {/* Step 2: Email OTP */}
        {step === "email-otp" && (
          <div className="bg-gray-900 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Step 2: Enter Email OTP</h2>
            <p className="text-gray-400 mb-4">Check your email ({email}) for the verification code</p>
            <input
              type="text"
              value={emailOtp}
              onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              maxLength={6}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded mb-4 text-2xl tracking-widest text-center"
            />
            <div className="flex gap-4">
              <button
                onClick={verifyEmailOtp}
                disabled={loading || emailOtp.length !== 6}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded font-bold"
              >
                {loading ? "Verifying..." : "Verify Email OTP"}
              </button>
              <button
                onClick={() => setStep("email")}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded"
              >
                Back
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Phone */}
        {step === "phone" && (
          <div className="bg-gray-900 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Step 3: Enter Phone Number</h2>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1234567890"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded mb-4"
            />
            <div className="flex gap-4">
              <button
                onClick={sendPhone}
                disabled={loading || !phone}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded font-bold"
              >
                {loading ? "Sending..." : "Send Phone OTP"}
              </button>
              <button
                onClick={() => setStep("email-otp")}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded"
              >
                Back
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Phone OTP */}
        {step === "phone-otp" && (
          <div className="bg-gray-900 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Step 4: Enter Phone OTP</h2>
            <p className="text-gray-400 mb-4">Check your phone ({phone}) for the verification code</p>
            <input
              type="text"
              value={phoneOtp}
              onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              maxLength={6}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded mb-4 text-2xl tracking-widest text-center"
            />
            <div className="flex gap-4">
              <button
                onClick={verifyPhoneOtp}
                disabled={loading || phoneOtp.length !== 6}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded font-bold"
              >
                {loading ? "Verifying..." : "Verify Phone OTP"}
              </button>
              <button
                onClick={() => setStep("phone")}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded"
              >
                Back
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Complete */}
        {step === "complete" && (
          <div className="bg-green-900 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">✓ Authentication Complete!</h2>
            <p className="text-gray-300 mb-4">You have successfully authenticated with Tinder</p>
            {authToken && (
              <div className="mb-4">
                <p className="text-sm text-gray-300 mb-2">Auth Token:</p>
                <p className="text-xs font-mono break-all bg-gray-800 p-2 rounded">{authToken}</p>
              </div>
            )}
            <button
              onClick={reset}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded"
            >
              Start Over
            </button>
          </div>
        )}

        {/* Decoded Response */}
        {decoded && (
          <div className="bg-gray-900 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-bold mb-4">Decoded Protobuf</h3>
            <pre className="bg-gray-800 p-4 rounded overflow-auto text-xs">
              {JSON.stringify(decoded, null, 2)}
            </pre>
          </div>
        )}

        {/* Response Display */}
        {response && (
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4">Raw Response</h3>
            <pre className="bg-gray-800 p-4 rounded overflow-auto text-xs">
              {JSON.stringify(response, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
