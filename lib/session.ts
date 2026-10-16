// Simple session management using browser storage
export function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  
  let sessionId = sessionStorage.getItem('survey_session_id');
  
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('survey_session_id', sessionId);
  }
  
  return sessionId;
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem('survey_session_id');
}

export async function trackEvent(
  event: string,
  data: Record<string, any>
): Promise<boolean> {
  try {
    const response = await fetch('/api/telegram/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: event, data }),
    });
    
    return response.ok;
  } catch (error) {
    console.error('Failed to track event:', error);
    return false;
  }
}
