"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch real-time data from Convex
  const stats = useQuery(api.adminQueries.getDashboardStats) as any;
  const recentSessions = useQuery(api.adminQueries.getRecentSessions, { limit: 5 }) as any;
  const recentOtps = useQuery(api.adminQueries.getRecentOtpSubmissions, { limit: 5 }) as any;

  const loading = !stats;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      {/* Compact Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-pink-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <Image src="/tinder.png" alt="Tinder" width={28} height={28} />
              <h1 className="text-lg font-bold bg-gradient-to-r from-pink-600 to-orange-500 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
            </div>
            <a href="/" className="text-xs text-gray-500 hover:text-gray-700 font-medium">
              Close
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Compact Tabs */}
        <div className="mb-6">
          <nav className="flex space-x-4 overflow-x-auto">
            {[
              { id: "overview", label: "Overview", icon: "📊" },
              { id: "sessions", label: "Sessions", icon: "🔥" },
              { id: "verifications", label: "OTPs", icon: "✅" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${activeTab === tab.id
                  ? "bg-gradient-to-r from-pink-500 to-orange-500 text-white shadow-lg"
                  : "bg-white text-gray-600 hover:bg-gray-50 shadow"
                  }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Compact Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard
                title="Total Sessions"
                value={stats.totalSessions}
                icon="🎯"
                gradient="from-blue-500 to-cyan-500"
              />
              <StatCard
                title="Active Now"
                value={stats.activeSessions}
                icon="🔥"
                gradient="from-orange-500 to-red-500"
              />
              <StatCard
                title="Completed"
                value={stats.completedSurveys}
                icon="✅"
                gradient="from-green-500 to-emerald-500"
              />
              <StatCard
                title="Verified Users"
                value={stats.verifiedUsers}
                icon="⭐"
                gradient="from-purple-500 to-pink-500"
              />
            </div>

            {/* System Health - Compact */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-pink-100 p-4">
              <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                <span>💚</span> System Health
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <HealthBadge label="Database" status="Active" />
                <HealthBadge label="Bot" status="Active" />
                <HealthBadge label="Webhook" status="Active" />
                <HealthBadge label="Email" status="Active" />
              </div>
            </div>

            {/* Verification Stats - Visual */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <VerificationCard
                label="Pending"
                count={stats.pendingOtps}
                color="yellow"
                icon="⏳"
              />
              <VerificationCard
                label="Approved"
                count={stats.approvedOtps}
                color="green"
                icon="✅"
              />
              <VerificationCard
                label="Declined"
                count={stats.declinedOtps}
                color="red"
                icon="❌"
              />
            </div>
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === "sessions" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Recent Sessions</h2>
              <div className="flex gap-2">
                <Badge label="Active" count={stats.activeSessions} color="green" />
                <Badge label="Invalidated" count={stats.invalidatedSessions} color="red" />
              </div>
            </div>

            <div className="space-y-2">
              {recentSessions && recentSessions.length > 0 ? (
                recentSessions.map((session) => (
                  <SessionCard key={session._id} session={session} />
                ))
              ) : (
                <EmptyState message="No sessions yet" />
              )}
            </div>
          </div>
        )}

        {/* Verifications Tab */}
        {activeTab === "verifications" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Recent OTP Submissions</h2>
              <div className="flex gap-2">
                <Badge label="Email" count={stats.emailVerifications} color="blue" />
                <Badge label="Phone" count={stats.phoneVerifications} color="purple" />
              </div>
            </div>

            <div className="space-y-2">
              {recentOtps && recentOtps.length > 0 ? (
                recentOtps.map((otp) => (
                  <OtpCard key={otp._id} otp={otp} />
                ))
              ) : (
                <EmptyState message="No OTP submissions yet" />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Compact Components
function StatCard({ title, value, icon, gradient }: any) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-pink-100 p-4 hover:shadow-xl transition-shadow">
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-2xl mb-2`}>
        {icon}
      </div>
      <p className="text-xs font-medium text-gray-600 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function HealthBadge({ label, status }: any) {
  return (
    <div className="flex items-center justify-between bg-green-50 px-3 py-2 rounded-lg">
      <span className="text-xs font-medium text-gray-700">{label}</span>
      <span className="text-xs font-bold text-green-600">{status}</span>
    </div>
  );
}

function VerificationCard({ label, count, color, icon }: any) {
  const colors: any = {
    yellow: "from-yellow-400 to-orange-400",
    green: "from-green-400 to-emerald-400",
    red: "from-red-400 to-pink-400",
  };

  return (
    <div className={`bg-gradient-to-br ${colors[color]} rounded-xl shadow-lg p-4 text-white`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-3xl">{icon}</span>
        <span className="text-3xl font-bold">{count}</span>
      </div>
      <p className="text-sm font-medium opacity-90">{label}</p>
    </div>
  );
}

function Badge({ label, count, color }: any) {
  const colors: any = {
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold ${colors[color]}`}>
      {label}: {count}
    </span>
  );
}

function SessionCard({ session }: any) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow border border-pink-100 p-3 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono text-gray-500 truncate">{session.sessionId}</p>
          <p className="text-xs text-gray-600 mt-1">
            {new Date(session.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="ml-4">
          {session.invalidated ? (
            <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-bold">
              Invalidated
            </span>
          ) : (
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">
              Active
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function OtpCard({ otp }: any) {
  const statusColors: any = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    declined: "bg-red-100 text-red-700",
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow border border-pink-100 p-3 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-gray-700 uppercase">{otp.otpType}</span>
            <span className="text-xs text-gray-500">{otp.contactInfo}</span>
          </div>
          <p className="text-xs text-gray-600">
            {new Date(otp.submittedAt).toLocaleString()}
          </p>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-bold ${statusColors[otp.status]}`}>
          {otp.status}
        </span>
      </div>
    </div>
  );
}

function EmptyState({ message }: any) {
  return (
    <div className="bg-white/50 rounded-lg border-2 border-dashed border-gray-200 p-8 text-center">
      <p className="text-gray-400 text-sm">{message}</p>
    </div>
  );
}
