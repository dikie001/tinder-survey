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

export function getSelectedReward(): 'gold' | 'cash' | null {
  if (typeof window === 'undefined') return null;

  const reward = sessionStorage.getItem('selected_reward');
  return reward === 'gold' || reward === 'cash' ? reward : null;
}

export function setSelectedReward(reward: 'gold' | 'cash'): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem('selected_reward', reward);
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem('survey_session_id');
  sessionStorage.removeItem('selected_reward');
}

export async function trackEvent(
  event: string,
  data: Record<string, any>
): Promise<boolean> {
  try {
    // Validate inputs
    if (!event || typeof event !== 'string') {
      console.error('trackEvent: Invalid event name');
      return false;
    }

    if (!data || typeof data !== 'object') {
      console.error('trackEvent: Invalid data object');
      return false;
    }

    const response = await fetch('/api/telegram/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: event, data }),
    });

    if (!response.ok) {
      console.error(`trackEvent: Failed with status ${response.status}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to track event:', error);
    return false;
  }
}
