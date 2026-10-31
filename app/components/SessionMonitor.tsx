"use client";

import { useEffect, useRef } from "react";
import { getSessionId } from "@/lib/session";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface SessionMonitorProps {
  onInvalidated: () => void;
  onBlocked?: () => void;
}

export default function SessionMonitor({ onInvalidated, onBlocked }: SessionMonitorProps) {
  const sessionId = getSessionId();
  const lastInvalidatedStateRef = useRef(false);
  const lastBlockedStateRef = useRef(false);

  // Real-time subscription to session status
  const sessionStatus = useQuery(
    api.sessions.getSessionStatus,
    sessionId ? { sessionId } : "skip"
  );

  // Monitor real-time subscription for invalidation and blocks
  useEffect(() => {
    if (!sessionId || !sessionStatus) {
      return;
    }

    const timestamp = new Date().toISOString();

    // Check if user is blocked
    if (sessionStatus.blocked && !lastBlockedStateRef.current) {
      // User was just blocked
      lastBlockedStateRef.current = true;

      console.log(`\n${'═'.repeat(70)}`);
      console.log(`🚫 [${timestamp}] USER BLOCK DETECTED`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`📋 Session ID: ${sessionId}`);
      console.log(`📝 Reason: ${sessionStatus.blockedReason || 'No reason provided'}`);
      console.log(`💥 Triggering block callback...`);
      console.log(`${'═'.repeat(70)}\n`);

      if (onBlocked) {
        onBlocked();
      }
    } else if (!sessionStatus.blocked && lastBlockedStateRef.current) {
      // User was unblocked
      lastBlockedStateRef.current = false;

      console.log(`\n${'═'.repeat(70)}`);
      console.log(`✅ [${timestamp}] USER UNBLOCKED`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`📋 Session ID: ${sessionId}`);
      console.log(`${'═'.repeat(70)}\n`);
    }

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
  }, [sessionId, sessionStatus, onInvalidated, onBlocked]);

  return null;
}
