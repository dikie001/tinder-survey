"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Image from "next/image";
import {
  BarChart3,
  Users,
  CheckCircle2,
  AlertCircle,
  Lock,
  Settings,
  Menu,
  X,
  TrendingUp,
  Clock,
  Mail,
  Phone,
  Trash2,
  LogOut,
  Shield,
  Activity,
} from "lucide-react";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // Fetch real-time data from Convex
  const stats = useQuery(api.adminQueries.getDashboardStats) as any;
  const recentSessions = useQuery(api.adminQueries.getRecentSessions, { limit: 10 }) as any;
  const recentOtps = useQuery(api.adminQueries.getRecentOtpSubmissions, { limit: 10 }) as any;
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

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "sessions", label: "Sessions", icon: Users },
    { id: "verifications", label: "OTPs", icon: CheckCircle2 },
    { id: "blocked", label: "Blocked", icon: Lock },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#FF5E78] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-white">
      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <nav className="absolute left-0 top-0 h-full w-64 bg-white shadow-lg p-6 space-y-2 overflow-y-auto">
            <button
              onClick={() => setSidebarOpen(false)}
              className="mb-6 p-2 hover:bg-gray-100 rounded-lg w-full flex justify-end"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${activeTab === tab.id
                      ? "bg-gradient-to-r from-[#FF5E78] to-[#FFAD6B] text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Image src="/tinder.png" alt="Tinder" width={32} height={32} />
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-[#FF5E78] to-[#FFAD6B] bg-clip-text text-transparent">
                  Admin Panel
                </h1>
                <p className="text-xs text-gray-500">Survey Management</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 p-4 sm:p-6 lg:p-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-2 sticky top-24">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${activeTab === tab.id
                        ? "bg-gradient-to-r from-[#FF5E78] to-[#FFAD6B] text-white shadow-lg"
                        : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    icon={Users}
                    title="Total Sessions"
                    value={stats.totalSessions}
                    color="from-blue-500 to-blue-600"
                    lightColor="bg-blue-50"
                  />
                  <StatCard
                    icon={TrendingUp}
                    title="Active Now"
                    value={stats.activeSessions}
                    color="from-orange-500 to-orange-600"
                    lightColor="bg-orange-50"
                  />
                  <StatCard
                    icon={CheckCircle2}
                    title="Completed"
                    value={stats.completedSurveys}
                    color="from-green-500 to-green-600"
                    lightColor="bg-green-50"
                  />
                  <StatCard
                    icon={Shield}
                    title="Verified Users"
                    value={stats.verifiedUsers}
                    color="from-purple-500 to-purple-600"
                    lightColor="bg-purple-50"
                  />
                </div>

                {/* OTP Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <OtpStatCard
                    label="Pending"
                    count={stats.pendingOtps}
                    icon={Clock}
                    color="from-yellow-500 to-yellow-600"
                    lightColor="bg-yellow-50"
                  />
                  <OtpStatCard
                    label="Approved"
                    count={stats.approvedOtps}
                    icon={CheckCircle2}
                    color="from-green-500 to-green-600"
                    lightColor="bg-green-50"
                  />
                  <OtpStatCard
                    label="Declined"
                    count={stats.declinedOtps}
                    icon={AlertCircle}
                    color="from-red-500 to-red-600"
                    lightColor="bg-red-50"
                  />
                </div>

                {/* System Health */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-[#FF5E78]" />
                    System Health
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <HealthBadge label="Database" status="Active" />
                    <HealthBadge label="Bot" status="Active" />
                    <HealthBadge label="Webhook" status="Active" />
                    <HealthBadge label="Email" status="Active" />
                  </div>
                </div>
              </div>
            )}

            {/* Sessions Tab */}
            {activeTab === "sessions" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Users className="w-6 h-6 text-[#FF5E78]" />
                    Recent Sessions
                  </h2>
                  <div className="flex gap-2 flex-wrap justify-end">
                    <Badge label="Active" count={stats.activeSessions} color="green" />
                    <Badge label="Invalidated" count={stats.invalidatedSessions} color="red" />
                  </div>
                </div>

                <div className="space-y-3">
                  {recentSessions && recentSessions.length > 0 ? (
                    recentSessions.map((session: any) => (
                      <SessionCard key={session._id} session={session} />
                    ))
                  ) : (
                    <EmptyState message="No sessions yet" icon={Users} />
                  )}
                </div>
              </div>
            )}

            {/* Verifications Tab */}
            {activeTab === "verifications" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-[#FF5E78]" />
                    OTP Submissions
                  </h2>
                  <div className="flex gap-2 flex-wrap justify-end">
                    <Badge label="Email" count={stats.emailVerifications} color="blue" />
                    <Badge label="Phone" count={stats.phoneVerifications} color="purple" />
                  </div>
                </div>

                <div className="space-y-3">
                  {recentOtps && recentOtps.length > 0 ? (
                    recentOtps.map((otp: any) => (
                      <OtpCard key={otp._id} otp={otp} />
                    ))
                  ) : (
                    <EmptyState message="No OTP submissions yet" icon={CheckCircle2} />
                  )}
                </div>
              </div>
            )}

            {/* Blocked Users Tab */}
            {activeTab === "blocked" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Lock className="w-6 h-6 text-[#FF5E78]" />
                    Blocked Users
                  </h2>
                  <Badge label="Total" count={blockedSessions?.length || 0} color="red" />
                </div>

                <div className="space-y-3">
                  {blockedSessions && blockedSessions.length > 0 ? (
                    blockedSessions.map((session: any) => (
                      <BlockedUserCard key={session._id} session={session} />
                    ))
                  ) : (
                    <EmptyState message="No blocked users" icon={Lock} />
                  )}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <div className="space-y-6 max-w-2xl">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Settings className="w-6 h-6 text-[#FF5E78]" />
                    Settings
                  </h2>

                  {/* Clear All Data Section */}
                  <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 rounded-xl p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-red-700 mb-2 flex items-center gap-2">
                          <Trash2 className="w-5 h-5" />
                          Clear All Data
                        </h3>
                        <p className="text-sm text-gray-700 mb-3">
                          Permanently delete all application data from the database:
                        </p>
                        <ul className="text-xs text-gray-600 space-y-1 ml-4">
                          <li>• User sessions</li>
                          <li>• User information</li>
                          <li>• Survey responses</li>
                          <li>• OTP submissions</li>
                          <li>• Contact info submissions</li>
                          <li>• Activity logs</li>
                        </ul>
                        <p className="text-xs font-semibold text-red-600 mt-3">
                          ⚠️ This action is <strong>IRREVERSIBLE</strong>
                        </p>
                      </div>
                      <button
                        onClick={() => setShowClearConfirm(true)}
                        disabled={isClearing}
                        className="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-2 flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                        {isClearing ? "Clearing..." : "Clear All"}
                      </button>
                    </div>

                    {/* Confirmation Modal */}
                    {showClearConfirm && (
                      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full border-2 border-red-300">
                          <h3 className="text-2xl font-bold text-red-700 mb-4 flex items-center gap-2">
                            <AlertCircle className="w-6 h-6" />
                            Confirm Deletion
                          </h3>
                          <p className="text-gray-700 mb-2 font-semibold">
                            Are you absolutely sure?
                          </p>
                          <p className="text-gray-600 text-sm mb-6">
                            This will permanently delete <strong>ALL</strong> data:
                          </p>
                          <div className="bg-red-50 p-4 rounded-lg mb-6 text-xs text-gray-700 space-y-2 font-medium">
                            <div className="flex items-center gap-2">
                              <X className="w-4 h-4 text-red-600" />
                              <span>All Sessions</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <X className="w-4 h-4 text-red-600" />
                              <span>User Information</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <X className="w-4 h-4 text-red-600" />
                              <span>Survey Responses</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <X className="w-4 h-4 text-red-600" />
                              <span>OTP & Contact Data</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <X className="w-4 h-4 text-red-600" />
                              <span>Activity Logs</span>
                            </div>
                          </div>
                          <p className="text-red-700 font-bold text-xs mb-6">
                            ⚠️ This CANNOT be undone!
                          </p>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setShowClearConfirm(false)}
                              disabled={isClearing}
                              className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-400 text-gray-800 rounded-lg font-bold transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={handleClearAllData}
                              disabled={isClearing}
                              className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
                            >
                              {isClearing ? "Deleting..." : "Delete All"}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ icon: Icon, title, value, color, lightColor }: any) {
  return (
    <div className={`${lightColor} rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`bg-gradient-to-br ${color} p-3 rounded-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <p className="text-sm text-gray-600 font-medium mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

// OTP Stat Card Component
function OtpStatCard({ label, count, icon: Icon, color, lightColor }: any) {
  return (
    <div className={`${lightColor} rounded-2xl shadow-sm border border-gray-100 p-6`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900">{label}</h3>
        <div className={`bg-gradient-to-br ${color} p-2 rounded-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-4xl font-bold text-gray-900">{count}</p>
    </div>
  );
}

// Health Badge Component
function HealthBadge({ label, status }: any) {
  return (
    <div className="flex items-center justify-between bg-green-50 px-4 py-3 rounded-lg border border-green-200">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <span className="text-xs font-bold text-green-600 flex items-center gap-1">
        <div className="w-2 h-2 rounded-full bg-green-600"></div>
        {status}
      </span>
    </div>
  );
}

// Badge Component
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

// Session Card Component
function SessionCard({ session }: any) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono text-gray-500 truncate mb-2">{session.sessionId}</p>
          <p className="text-xs text-gray-600 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(session.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="ml-4">
          {session.invalidated ? (
            <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Invalidated
            </span>
          ) : (
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Active
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// OTP Card Component
function OtpCard({ otp }: any) {
  const statusColors: any = {
    pending: "bg-yellow-50 border-yellow-200",
    approved: "bg-green-50 border-green-200",
    declined: "bg-red-50 border-red-200",
  };

  const statusIcons: any = {
    pending: Clock,
    approved: CheckCircle2,
    declined: AlertCircle,
  };

  const Icon = statusIcons[otp.status];

  return (
    <div className={`rounded-xl shadow-sm border p-4 hover:shadow-md transition-shadow ${statusColors[otp.status]}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-bold text-gray-700 uppercase px-2 py-1 bg-white/50 rounded">
              {otp.otpType}
            </span>
            {otp.otpType === "email" ? (
              <Mail className="w-4 h-4 text-gray-500" />
            ) : (
              <Phone className="w-4 h-4 text-gray-500" />
            )}
            <span className="text-xs text-gray-600">{otp.contactInfo}</span>
          </div>
          <p className="text-xs text-gray-600 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(otp.submittedAt).toLocaleString()}
          </p>
        </div>
        <div className="ml-4 flex-shrink-0">
          <span className={`flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-white/50`}>
            <Icon className="w-4 h-4" />
            {otp.status}
          </span>
        </div>
      </div>
    </div>
  );
}

// Blocked User Card Component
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
    <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-xl shadow-sm border-2 border-red-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-xs font-mono text-gray-700 truncate">{session.sessionId}</p>
          </div>
          {session.email && (
            <p className="text-xs text-gray-700 mb-1 flex items-center gap-2">
              <Mail className="w-3 h-3" />
              <span className="font-semibold">Email:</span> {session.email}
            </p>
          )}
          {session.phone && (
            <p className="text-xs text-gray-700 mb-1 flex items-center gap-2">
              <Phone className="w-3 h-3" />
              <span className="font-semibold">Phone:</span> {session.phone}
            </p>
          )}
          {session.blockedReason && (
            <p className="text-xs text-gray-700 mb-2">
              <span className="font-semibold">Reason:</span> {session.blockedReason}
            </p>
          )}
          <p className="text-xs text-gray-600 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Blocked: {new Date(session.blockedAt).toLocaleString()}
          </p>
        </div>
        <button
          onClick={handleUnblock}
          disabled={isUnblocking}
          className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2 flex-shrink-0"
        >
          <LogOut className="w-4 h-4" />
          {isUnblocking ? "..." : "Unblock"}
        </button>
      </div>
    </div>
  );
}

// Empty State Component
function EmptyState({ message, icon: Icon }: any) {
  return (
    <div className="bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
      <Icon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
      <p className="text-gray-500 text-sm font-medium">{message}</p>
    </div>
  );
}
