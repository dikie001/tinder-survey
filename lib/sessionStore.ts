/**
 * Server-side session invalidation store
 * In production, use Redis or a database
 */

// Store of invalidated sessions
const invalidatedSessions = new Set<string>();

/**
 * Invalidate a session
 */
export function invalidateSession(sessionId: string): boolean {
  try {
    invalidatedSessions.add(sessionId);
    console.log(`🚫 Session invalidated: ${sessionId}`);
    return true;
  } catch (error) {
    console.error('❌ Error invalidating session:', error);
    return false;
  }
}

/**
 * Check if a session is invalidated
 */
export function isSessionInvalidated(sessionId: string): boolean {
  return invalidatedSessions.has(sessionId);
}

/**
 * Clear a session from invalidated list
 */
export function clearInvalidatedSession(sessionId: string): void {
  invalidatedSessions.delete(sessionId);
}

/**
 * Get all invalidated sessions
 */
export function getAllInvalidatedSessions(): string[] {
  return Array.from(invalidatedSessions);
}
