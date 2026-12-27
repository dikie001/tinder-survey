"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Copy, Trash2, Plus, Check, X } from "lucide-react";

export default function AdminConfigPage() {
  const [chatIds, setChatIds] = useState<any[]>([]);
  const [newChatId, setNewChatId] = useState("");
  const [adminName, setAdminName] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Fetch all admins
  const admins = useQuery(api.admin.getAllAdmins) as any;

  // Mutations
  const addAdminMutation = useMutation(api.admin.addAdminChatId);
  const removeAdminMutation = useMutation(api.admin.removeAdminChatId);

  useEffect(() => {
    if (admins) {
      setChatIds(admins);
    }
  }, [admins]);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newChatId.trim()) {
      setMessage({ type: "error", text: "Chat ID is required" });
      return;
    }

    setLoading(true);
    try {
      await addAdminMutation({
        chatId: newChatId.trim(),
        name: adminName.trim() || undefined,
      });

      setMessage({ type: "success", text: "Admin added successfully" });
      setNewChatId("");
      setAdminName("");
    } catch (error) {
      setMessage({
        type: "error",
        text: `Failed to add admin: ${error instanceof Error ? error.message : "Unknown error"}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveAdmin = async (chatId: string) => {
    if (!window.confirm(`Remove admin ${chatId}?`)) return;

    setLoading(true);
    try {
      await removeAdminMutation({ chatId });

      // Immediately update local state to reflect the change
      setChatIds(prev =>
        prev.map(admin =>
          admin.chatId === chatId
            ? { ...admin, isActive: false }
            : admin
        )
      );

      setMessage({ type: "success", text: "Admin removed successfully" });
    } catch (error) {
      setMessage({
        type: "error",
        text: `Failed to remove admin: ${error instanceof Error ? error.message : "Unknown error"}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Admin Configuration</h1>
          <p className="text-slate-400 text-sm">Manage authorized Telegram chat IDs for admin notifications</p>
        </div>

        {/* Message Alert */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${message.type === "success"
              ? "bg-green-500/20 border border-green-500/50 text-green-100"
              : "bg-red-500/20 border border-red-500/50 text-red-100"
              }`}
          >
            {message.type === "success" ? (
              <Check className="w-5 h-5 flex-shrink-0" />
            ) : (
              <X className="w-5 h-5 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Add New Admin Form */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Add New Admin</h2>

          <form onSubmit={handleAddAdmin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Telegram Chat ID
              </label>
              <input
                type="text"
                value={newChatId}
                onChange={(e) => setNewChatId(e.target.value)}
                placeholder="e.g., 123456789"
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                Get your chat ID by sending /chatid to the bot
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Admin Name (Optional)
              </label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="e.g., John Doe"
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {loading ? "Adding..." : "Add Admin"}
            </button>
          </form>
        </div>

        {/* Current Admins List */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Authorized Admins ({chatIds.length})
          </h2>

          {chatIds.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400">No admins configured yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {chatIds.filter(admin => admin.isActive).map((admin) => (
                <div
                  key={admin._id}
                  className="flex items-center justify-between p-4 rounded-lg border bg-slate-700/50 border-green-500/30"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <code className="text-sm font-mono text-blue-400">{admin.chatId}</code>
                      {admin.name && (
                        <span className="text-sm text-slate-400">({admin.name})</span>
                      )}
                      <span className="text-xs px-2 py-1 bg-green-500/20 text-green-300 rounded-full">
                        Active
                      </span>
                    </div>
                    {admin.lastActive && (
                      <p className="text-xs text-slate-500 mt-1">
                        Last active: {new Date(admin.lastActive).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(admin.chatId)}
                      className="p-2 hover:bg-slate-600 rounded-lg transition-colors"
                      title="Copy chat ID"
                    >
                      {copied === admin.chatId ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <button
                      onClick={() => handleRemoveAdmin(admin.chatId)}
                      disabled={loading}
                      className="p-2 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Remove admin"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 p-4 bg-slate-700/30 border border-slate-700 rounded-lg">
          <p className="text-xs text-slate-400">
            💡 <strong>Tip:</strong> To get your chat ID, send <code className="text-slate-300">/chatid</code> to your Telegram bot. All admins will receive notifications and can approve/decline requests.
          </p>
        </div>
      </div>
    </div>
  );
}
