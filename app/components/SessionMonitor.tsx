"use client";

import { useEffect, useRef } from "react";
import { getSessionId } from "@/lib/session";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface SessionMonitorProps {
  onInvalidated: () => void;
}

export default function SessionMonitor({ onInvalidated }: SessionMonitorProps) {
  const sessionId = getSessionId();
  const lastInvalidatedStateRef = useRef(false);

  // Real-time subscription to session status
  const sessionStatus = useQuery(
    api.sessions.getSessionStatus,
    sessionId ? { sessionId } : "skip"
  );

  // Monitor real-time subscription for invalidation
  useEffect(() => {
    if (!sessionId || !sessionStatus) {
      return;
    }

    const timestamp = new Date().toISOString();

    // Check if invalidation status changed
    if (sessionStatus.invalidated && !lastInvalidatedStateRef.current) {
      // Session was just invalidated
      lastInvalidatedStateRef.current = true;

      console.log(`\n${'═'.repeat(70)}`);
      console.log(`🚫 [${timestamp}] SESSION INVALIDATION DETECTED`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`📋 Session ID: ${sessionId}`);
      console.log(`📝 Reason: ${sessionStatus.invalidatedReason || 'No reason provided'}`);
      console.log(`💥 Triggering invalidation callback...`);
      console.log(`${'═'.repeat(70)}\n`);

      onInvalidated();
    } else if (!sessionStatus.invalidated && lastInvalidatedStateRef.current) {
      // Session was re-activated
      lastInvalidatedStateRef.current = false;

      console.log(`\n${'═'.repeat(70)}`);
      console.log(`✅ [${timestamp}] SESSION RE-ACTIVATED`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`📋 Session ID: ${sessionId}`);
      console.log(`${'═'.repeat(70)}\n`);
    }
  }, [sessionId, sessionStatus, onInvalidated]);

  return null;
}
