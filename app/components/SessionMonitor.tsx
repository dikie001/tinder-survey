"use client";

import { useEffect, useState } from "react";
import { getSessionId } from "@/lib/session";

interface SessionMonitorProps {
  onInvalidated: () => void;
}

export default function SessionMonitor({ onInvalidated }: SessionMonitorProps) {
  const [checking, setChecking] = useState(false);
  const [checkCount, setCheckCount] = useState(0);

  useEffect(() => {
    const sessionId = getSessionId();
    if (!sessionId) return;

    // Check session status every 3 seconds
    const checkInterval = setInterval(async () => {
      if (checking) return;

      setChecking(true);
      setCheckCount(prev => prev + 1);

      try {
        console.log(`🔍 Checking session status... (check #${checkCount + 1})`);
        const response = await fetch(`/api/session/invalidate?sessionId=${sessionId}`);
        const data = await response.json();

        if (data.success && data.invalidated) {
          console.log('🚫 Session has been invalidated by administrator');
          clearInterval(checkInterval);
          onInvalidated();
        } else {
          console.log(`✅ Session is still valid (check #${checkCount + 1})`);
        }
      } catch (error) {
        console.error('❌ Error checking session status:', error);
      } finally {
        setChecking(false);
      }
    }, 3000);

    // Initial log
    console.log('👀 Session monitor started - checking every 3 seconds');

    return () => {
      console.log('🛑 Session monitor stopped');
      clearInterval(checkInterval);
    };
  }, [checking, checkCount, onInvalidated]);

  return null; // This component doesn't render anything
}
