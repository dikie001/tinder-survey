"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // Fetch real-time data from Convex
  const stats = useQuery(api.adminQueries.getDashboardStats) as any;
  const recentSessions = useQuery(api.adminQueries.getRecentSessions, { limit: 5 }) as any;
  const recentOtps = useQuery(api.adminQueries.getRecentOtpSubmissions, { limit: 5 }) as any;
  const blockedSessions = useQuery(api.sessions.getBlockedSessions) as any;

  const loading = !stats;

  const handleClearAllData = async () => {
    setIsClearing(true);
    try {
      const response = await fetch("/api/convex/clear-all-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        alert("✅ All data cleared successfully!");
        setShowClearConfirm(false);
        // Reload the page to refresh all data
        window.location.reload();
      } else {
        const error = await response.json();
        alert(`❌ Failed to clear data: ${error.message}`);
      }
    } catch (error) {
      console.error("Error clearing data:", error);
      alert("❌ Error clearing data");
    } finally {
      setIsClearing(false);
    }
  };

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
                Admin  Panel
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
              { id: "verifications", label: "OTPs", icon: "✅" },
              { id: "blocked", label: "Blocked Users", icon: "🚫" },
              { id: "settings", label: "Settings", icon: "⚙️" }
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
                gradient="from-blue-500 to-cyan-500"
              />
              <StatCard
                title="Active Now"
                value={stats.activeSessions}
                gradient="from-orange-500 to-red-500"
              />
              <StatCard
                title="Completed"
                value={stats.completedSurveys}
                gradient="from-green-500 to-emerald-500"
              />
              <StatCard
                title="Verified Users"
                value={stats.verifiedUsers}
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
                recentSessions.map((session: any) => (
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
                recentOtps.map((otp: any) => (
                  <OtpCard key={otp._id} otp={otp} />
                ))
              ) : (
                <EmptyState message="No OTP submissions yet" />
              )}
            </div>
          </div>
        )}

        {/* Blocked Users Tab */}
        {activeTab === "blocked" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Blocked Users</h2>
              <Badge label="Total" count={blockedSessions?.length || 0} color="red" />
            </div>

            <div className="space-y-2">
              {blockedSessions && blockedSessions.length > 0 ? (
                blockedSessions.map((session: any) => (
                  <BlockedUserCard key={session._id} session={session} />
                ))
              ) : (
                <EmptyState message="No blocked users" />
              )}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="space-y-6 max-w-2xl">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-pink-100 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">⚙️ Admin Settings</h2>

              {/* Clear All Data Section */}
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-red-700 mb-2">🧹 Clear All Data</h3>
                    <p className="text-sm text-gray-700 mb-4">
                      Delete all application data from the database including:
                    </p>
                    <ul className="text-xs text-gray-600 space-y-1 ml-4 mb-4">
                      <li>• All user sessions</li>
                      <li>• User information</li>
                      <li>• Survey responses</li>
                      <li>• OTP submissions</li>
                      <li>• Contact info submissions</li>
                      <li>• Activity logs</li>
                    </ul>
                    <p className="text-xs font-semibold text-red-600">
                      ⚠️ This action is <strong>IRREVERSIBLE</strong>. All data will be permanently deleted.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowClearConfirm(true)}
                    disabled={isClearing}
                    className="ml-4 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg font-bold transition-colors whitespace-nowrap flex-shrink-0"
                  >
                    {isClearing ? "Clearing..." : "Clear All Data"}
                  </button>
                </div>

                {/* Confirmation Modal */}
                {showClearConfirm && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000]">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md border-2 border-red-300">
                      <h3 className="text-2xl font-bold text-red-700 mb-4">🚨 Confirm Data Deletion</h3>
                      <p className="text-gray-700 mb-2 font-semibold">Are you absolutely sure?</p>
                      <p className="text-gray-600 text-sm mb-6">
                        This will permanently delete <strong>ALL</strong> data from the database:
                      </p>
                      <div className="bg-red-50 p-3 rounded-lg mb-6 text-xs text-gray-600 space-y-1">
                        <div>✗ Sessions</div>
                        <div>✗ User Information</div>
                        <div>✗ Survey Responses</div>
                        <div>✗ OTP Submissions</div>
                        <div>✗ Contact Info</div>
                        <div>✗ Activity Logs</div>
                      </div>
                      <p className="text-red-600 font-bold text-xs mb-6">
                        This action CANNOT be undone!
                      </p>
                      <div className="flex gap-3">
                        <button
                          onClick={() => setShowClearConfirm(false)}
                          disabled={isClearing}
                          className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-400 text-gray-800 rounded-lg font-bold transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleClearAllData}
                          disabled={isClearing}
                          className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg font-bold transition-colors"
                        >
                          {isClearing ? "Deleting..." : "Yes, Delete All"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Compact Components
function StatCard({ title, value, gradient }: any) {
  return (
    <div className={`bg-gradient-to-br ${gradient} rounded-xl shadow-lg p-4 hover:shadow-xl transition-shadow`}>
      <p className="text-xs font-medium text-white/90 mb-1">{title}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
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

function BlockedUserCard({ session }: any) {
  const [isUnblocking, setIsUnblocking] = useState(false);

  const handleUnblock = async () => {
    setIsUnblocking(true);
    try {
      const response = await fetch("/api/convex/unblock-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.sessionId }),
      });

      if (response.ok) {
        alert("User unblocked successfully");
        // Trigger a refresh of the data by reloading
        window.location.reload();
      } else {
        alert("Failed to unblock user");
      }
    } catch (error) {
      console.error("Error unblocking user:", error);
      alert("Error unblocking user");
    } finally {
      setIsUnblocking(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg shadow border-2 border-red-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-red-600 font-bold text-lg">🚫</span>
            <p className="text-xs font-mono text-gray-600 truncate">{session.sessionId}</p>
          </div>
          {session.email && (
            <p className="text-xs text-gray-600 mb-1">
              <span className="font-semibold">Email:</span> {session.email}
            </p>
          )}
          {session.phone && (
            <p className="text-xs text-gray-600 mb-1">
              <span className="font-semibold">Phone:</span> {session.phone}
            </p>
          )}
          {session.blockedReason && (
            <p className="text-xs text-gray-600 mb-2">
              <span className="font-semibold">Reason:</span> {session.blockedReason}
            </p>
          )}
          <p className="text-xs text-gray-500">
            Blocked on: {new Date(session.blockedAt).toLocaleString()}
          </p>
        </div>
        <button
          onClick={handleUnblock}
          disabled={isUnblocking}
          className="ml-4 px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded text-xs font-bold transition-colors whitespace-nowrap"
        >
          {isUnblocking ? "..." : "Unblock"}
        </button>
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
