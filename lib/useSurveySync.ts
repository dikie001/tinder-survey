import { useCallback, useRef, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { SurveyData } from "@/app/components/questions";

/**
 * Custom hook for syncing survey data to Convex in real-time
 * Uses debouncing to avoid too many writes
 */
export function useSurveySync(sessionId: string) {
  const saveSurveyMutation = useMutation(api.sessions.saveSurveyResponse);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSyncRef = useRef<SurveyData | null>(null);

  const syncSurveyData = useCallback(
    async (surveyData: SurveyData) => {
      // Don't sync if data hasn't changed
      if (JSON.stringify(lastSyncRef.current) === JSON.stringify(surveyData)) {
        return;
      }

      try {
        console.log("💾 Syncing survey data to Convex...", surveyData);
        await saveSurveyMutation({
          sessionId,
          ...surveyData,
        });
        lastSyncRef.current = surveyData;
        console.log("✅ Survey data synced successfully");
      } catch (error) {
        console.error("❌ Error syncing survey data:", error);
      }
    },
    [sessionId, saveSurveyMutation]
  );

  const debouncedSync = useCallback(
    (surveyData: SurveyData) => {
      // Clear existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new timer - sync after 2 seconds of inactivity
      debounceTimerRef.current = setTimeout(() => {
        syncSurveyData(surveyData);
      }, 2000);
    },
    [syncSurveyData]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return debouncedSync;
}
