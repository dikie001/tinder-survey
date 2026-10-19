"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    // Fetch dashboard stats
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      // TODO: Fetch real stats from Convex
      const mockStats = {
        totalSurveys: 0,
        completedSurveys: 0,
        activeSessions: 0,
        pendingVerifications: 0,
        emailVerifications: 0,
        phoneVerifications: 0,
        invalidatedSessions: 0,
      };
      setStats(mockStats);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Image src="/tinder.png" alt="Tinder" width={32} height={32} />
              <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <button
              onClick={() => router.push("/")}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Close
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-8 border-b border-gray-200">
          <nav className="flex space-x-8">
            {["overview", "sessions", "verifications"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? "border-pink-500 text-pink-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">System Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total Surveys"
                value={stats?.totalSurveys || 0}
                icon="📊"
                color="blue"
              />
              <StatCard
                title="Completed"
                value={stats?.completedSurveys || 0}
                icon="✅"
                color="green"
              />
              <StatCard
                title="Active Sessions"
                value={stats?.activeSessions || 0}
                icon="🔥"
                color="orange"
              />
              <StatCard
                title="Pending Verifications"
                value={stats?.pendingVerifications || 0}
                icon="⏳"
                color="yellow"
              />
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
              <div className="space-y-3">
                <HealthItem label="Database" status="Connected" />
                <HealthItem label="Telegram Bot" status="Active" />
                <HealthItem label="Webhook" status="Registered" />
                <HealthItem label="Email Service" status="Active" />
              </div>
            </div>
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === "sessions" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Active Sessions</h2>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <p className="text-sm text-gray-600">
                  Total active sessions: <span className="font-semibold">{stats?.activeSessions || 0}</span>
                </p>
              </div>
              <div className="p-6">
                <p className="text-gray-500 text-center py-8">
                  No active sessions at the moment
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Verifications Tab */}
        {activeTab === "verifications" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Verification Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Email Verifications</h3>
                <div className="space-y-2">
                  <VerificationStat label="Pending" value={0} />
                  <VerificationStat label="Approved" value={stats?.emailVerifications || 0} />
                  <VerificationStat label="Declined" value={0} />
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Phone Verifications</h3>
                <div className="space-y-2">
                  <VerificationStat label="Pending" value={0} />
                  <VerificationStat label="Approved" value={stats?.phoneVerifications || 0} />
                  <VerificationStat label="Declined" value={0} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: number; icon: string; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    yellow: "bg-yellow-50 text-yellow-600",
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`text-4xl ${colorClasses[color]} rounded-full w-16 h-16 flex items-center justify-center`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function HealthItem({ label, status }: { label: string; status: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-gray-600">{label}</span>
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
        {status}
      </span>
    </div>
  );
}

function VerificationStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-600">{label}</span>
      <span className="text-sm font-semibold text-gray-900">{value}</span>
    </div>
  );
}
