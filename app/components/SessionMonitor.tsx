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
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastInvalidatedStateRef = useRef(false);
  const logCounterRef = useRef(0);

  // Real-time subscription to session status
  // This automatically updates whenever the session document changes in Convex
  const sessionStatus = useQuery(
    api.sessions.getSessionStatus,
    sessionId ? { sessionId } : "skip"
  );

  // Monitor real-time subscription
  useEffect(() => {
    if (!sessionId) {
      console.log("👀 SessionMonitor: Waiting for session ID...");
      return;
    }

    const logId = ++logCounterRef.current;
    const timestamp = new Date().toISOString();

    console.log(`\n${'═'.repeat(70)}`);
    console.log(`👁️  [${timestamp}] SESSION MONITOR ACTIVATED (Log #${logId})`);
    console.log(`${'═'.repeat(70)}`);
    console.log(`📍 Session ID: ${sessionId}`);
    console.log(`📊 Subscription Status: Connected to Convex real-time updates`);

    return () => {
      const deactivateTimestamp = new Date().toISOString();
      console.log(`\n${'═'.repeat(70)}`);
      console.log(`🛑 [${deactivateTimestamp}] SESSION MONITOR DEACTIVATED (Log #${logId})`);
      console.log(`${'═'.repeat(70)}\n`);
    };
  }, [sessionId]);

  // Monitor subscription updates and real-time changes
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
      console.log(`🚫 [${timestamp}] SESSION INVALIDATION DETECTED (Real-time)`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`📋 Session ID: ${sessionId}`);
      console.log(`⏱️  Invalidated At: ${sessionStatus.invalidatedAt ? new Date(sessionStatus.invalidatedAt).toISOString() : 'N/A'}`);
      console.log(`📝 Reason: ${sessionStatus.invalidatedReason || 'No reason provided'}`);
      console.log(`${'─'.repeat(70)}`);
      console.log(`🔴 Status Update: INVALIDATED`);
      console.log(`💥 Triggering onInvalidated() callback...`);
      console.log(`${'═'.repeat(70)}\n`);

      onInvalidated();
    } else if (!sessionStatus.invalidated && lastInvalidatedStateRef.current) {
      // Session was re-activated (reset)
      lastInvalidatedStateRef.current = false;

      console.log(`\n${'═'.repeat(70)}`);
      console.log(`✅ [${timestamp}] SESSION RE-ACTIVATED`);
      console.log(`${'═'.repeat(70)}`);
      console.log(`📋 Session ID: ${sessionId}`);
      console.log(`🟢 Status Update: ACTIVE`);
      console.log(`${'═'.repeat(70)}\n`);
    } else if (sessionStatus.invalidated && lastInvalidatedStateRef.current) {
      // Already invalidated, just log periodic status
      console.log(`📍 [${timestamp}] Session remains INVALIDATED - monitoring...`);
    } else {
      // Session is active
      console.log(`📍 [${timestamp}] Session is ACTIVE - monitoring...`);
    }
  }, [sessionId, sessionStatus, onInvalidated]);

  // Fallback polling mechanism (as backup for real-time updates)
  useEffect(() => {
    if (!sessionId) return;

    const startPolling = () => {
      const pollTimestamp = new Date().toISOString();
      console.log(`\n⏱️  [${pollTimestamp}] FALLBACK POLLING ENABLED (30s interval)`);
      console.log(`   This runs if real-time subscriptions disconnect`);

      pollingIntervalRef.current = setInterval(async () => {
        try {
          const response = await fetch(
            `/api/convex/check-session-status?sessionId=${encodeURIComponent(sessionId)}`
          );

          if (!response.ok) {
            console.error(`⚠️  Poll failed: HTTP ${response.status}`);
            return;
          }

          const data = await response.json();
          const pollCheckTimestamp = new Date().toISOString();

          if (data.invalidated && !lastInvalidatedStateRef.current) {
            lastInvalidatedStateRef.current = true;

            console.log(`\n${'═'.repeat(70)}`);
            console.log(`🚫 [${pollCheckTimestamp}] SESSION INVALIDATION DETECTED (Polling Fallback)`);
            console.log(`${'═'.repeat(70)}`);
            console.log(`📋 Session ID: ${sessionId}`);
            console.log(`⏱️  Invalidated At: ${data.invalidatedAt ? new Date(data.invalidatedAt).toISOString() : 'N/A'}`);
            console.log(`📝 Reason: ${data.invalidatedReason || 'No reason provided'}`);
            console.log(`⚠️  Source: Fallback polling (real-time may have disconnected)`);
            console.log(`${'─'.repeat(70)}`);
            console.log(`🔴 Status: INVALIDATED`);
            console.log(`💥 Triggering onInvalidated() callback...`);
            console.log(`${'═'.repeat(70)}\n`);

            onInvalidated();
          }
        } catch (error) {
          console.error(`❌ Poll error:`, error instanceof Error ? error.message : String(error));
        }
      }, 30000); // Poll every 30 seconds
    };

    startPolling();

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        console.log(`\n⏱️  Fallback polling stopped`);
      }
    };
  }, [sessionId, onInvalidated]);

  return null;
}
