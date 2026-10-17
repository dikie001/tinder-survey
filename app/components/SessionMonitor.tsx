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

  // Use real-time Convex query to monitor session status
  // This will automatically re-run whenever the session document changes
  const sessionStatus = useQuery(
    api.sessions.getSessionStatus,
    sessionId ? { sessionId } : "skip"
  );

  useEffect(() => {
    // When session status changes and becomes invalidated
    if (sessionStatus?.invalidated) {
      console.log("🚫 Session has been invalidated by administrator");
      console.log("📋 Reason:", sessionStatus.invalidatedReason);
      onInvalidated();
    }
  }, [sessionStatus?.invalidated, sessionStatus?.invalidatedReason, onInvalidated]);

  useEffect(() => {
    if (sessionId) {
      console.log("👀 Real-time Session monitor started using Convex subscriptions");
    }

    return () => {
      if (sessionId) {
        console.log("🛑 Real-time Session monitor stopped");
      }
    };
  }, [sessionId]);

  return null; // This component doesn't render anything
}
