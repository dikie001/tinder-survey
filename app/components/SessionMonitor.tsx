"use client";

import { useEffect } from "react";
import { getSessionId } from "@/lib/session";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface SessionMonitorProps {
  onInvalidated: () => void;
}

export default function SessionMonitor({ onInvalidated }: SessionMonitorProps) {
  const sessionId = getSessionId();

  // Real-time subscription to session status
  // This automatically updates whenever the session document changes in Convex
  const sessionStatus = useQuery(
    api.sessions.getSessionStatus,
    sessionId ? { sessionId } : "skip"
  );

  useEffect(() => {
    if (sessionStatus?.invalidated) {
      console.log("🚫 Session has been invalidated in real-time!");
      console.log("📋 Reason:", sessionStatus.invalidatedReason);
      onInvalidated();
    }
  }, [sessionStatus?.invalidated, sessionStatus?.invalidatedReason, onInvalidated]);

  useEffect(() => {
    if (sessionId) {
      console.log("👀 Real-time Session Monitor activated via Convex subscriptions");
    }
    return () => {
      if (sessionId) {
        console.log("🛑 Real-time Session Monitor deactivated");
      }
    };
  }, [sessionId]);

  return null;
}
