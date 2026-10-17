"use client";

import { useEffect, useState } from "react";
import { getSessionId } from "@/lib/session";

interface SessionMonitorProps {
  onInvalidated: () => void;
}

export default function SessionMonitor({ onInvalidated }: SessionMonitorProps) {
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const sessionId = getSessionId();
    if (!sessionId) return;

    // Check session status every 3 seconds
    const checkInterval = setInterval(async () => {
      if (checking) return;
      
      setChecking(true);
      try {
        const response = await fetch(`/api/session/invalidate?sessionId=${sessionId}`);
        const data = await response.json();

        if (data.success && data.invalidated) {
          console.log('🚫 Session has been invalidated');
          clearInterval(checkInterval);
          onInvalidated();
        }
      } catch (error) {
        console.error('Error checking session status:', error);
      } finally {
        setChecking(false);
      }
    }, 3000);

    return () => clearInterval(checkInterval);
  }, [checking, onInvalidated]);

  return null; // This component doesn't render anything
}
