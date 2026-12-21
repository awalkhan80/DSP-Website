export interface AdminSession {
  email: string;
  name: string;
  role: string;
  token: string;
  loginTime: number;
  rememberMe: boolean;
}

const SESSION_STORAGE_KEY = 'phoenix_operator_admin_session_v2';
const LOCAL_STORAGE_KEY = 'phoenix_operator_admin_session_persistent_v2';
const ATTEMPTS_KEY = 'phoenix_operator_failed_attempts';
const LOCKOUT_KEY = 'phoenix_operator_lockout_until';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000; // 60 seconds

export const getLockoutRemainingSeconds = (): number => {
  try {
    const lockoutUntil = localStorage.getItem(LOCKOUT_KEY);
    if (!lockoutUntil) return 0;
    const until = parseInt(lockoutUntil, 10);
    const diff = until - Date.now();
    if (diff <= 0) {
      localStorage.removeItem(LOCKOUT_KEY);
      localStorage.removeItem(ATTEMPTS_KEY);
      return 0;
    }
    return Math.ceil(diff / 1000);
  } catch {
    return 0;
  }
};

export const getFailedAttemptsCount = (): number => {
  try {
    const attempts = localStorage.getItem(ATTEMPTS_KEY);
    return attempts ? parseInt(attempts, 10) : 0;
  } catch {
    return 0;
  }
};

export const recordFailedAttempt = (): { locked: boolean; remainingSeconds: number; attempts: number } => {
  try {
    const current = getFailedAttemptsCount() + 1;
    localStorage.setItem(ATTEMPTS_KEY, current.toString());
    
    if (current >= MAX_FAILED_ATTEMPTS) {
      const lockoutUntil = Date.now() + LOCKOUT_DURATION_MS;
      localStorage.setItem(LOCKOUT_KEY, lockoutUntil.toString());
      return { locked: true, remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000), attempts: current };
    }
    return { locked: false, remainingSeconds: 0, attempts: current };
  } catch {
    return { locked: false, remainingSeconds: 0, attempts: 1 };
  }
};

export const resetFailedAttempts = (): void => {
  try {
    localStorage.removeItem(ATTEMPTS_KEY);
    localStorage.removeItem(LOCKOUT_KEY);
  } catch {
    // Ignore storage errors
  }
};

export const getStoredAdminSession = (): AdminSession | null => {
  try {
    // Check sessionStorage first
    const sessionData = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (sessionData) {
      return JSON.parse(sessionData);
    }
    // Check persistent localStorage
    const persistentData = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (persistentData) {
      const session: AdminSession = JSON.parse(persistentData);
      // Ensure token is still valid (e.g., within 7 days)
      if (Date.now() - session.loginTime < 7 * 24 * 60 * 60 * 1000) {
        return session;
      }
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  } catch (e) {
    console.error('Error reading admin session', e);
  }
  return null;
};

export const saveAdminSession = (session: AdminSession): void => {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    if (session.rememberMe) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  } catch (e) {
    console.error('Error saving admin session', e);
  }
};

export const clearAdminSession = (): void => {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch (e) {
    console.error('Error clearing admin session', e);
  }
};

// Credentials are verified by the server (POST /api/admin/login) against
// environment-configured values. No credentials or tokens are hardcoded
// in the client; the session token is the server-issued signed token.
export const validateAdminCredentials = async (
  usernameOrEmail: string,
  passwordInput: string,
  rememberMe: boolean = false
): Promise<{
  success: boolean;
  error?: string;
  session?: AdminSession;
  attemptsLeft?: number;
  lockedSeconds?: number;
}> => {
  const lockoutSeconds = getLockoutRemainingSeconds();
  if (lockoutSeconds > 0) {
    return {
      success: false,
      error: `Security lockout active due to multiple failed login attempts. Please wait ${lockoutSeconds} seconds.`,
      lockedSeconds: lockoutSeconds,
    };
  }

  let data: any = null;
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: usernameOrEmail.trim(), password: passwordInput }),
    });
    data = await res.json().catch(() => null);
    if (res.ok && data?.ok && data?.token) {
      resetFailedAttempts();
      const session: AdminSession = {
        email: data.user?.email || usernameOrEmail.trim().toLowerCase(),
        name: data.user?.name || 'Admin',
        role: data.user?.role || 'Administrator',
        token: data.token,
        loginTime: Date.now(),
        rememberMe,
      };
      saveAdminSession(session);
      return { success: true, session };
    }
    if (res.status === 503) {
      return { success: false, error: data?.error || 'Admin login is not configured on the server.' };
    }
    if (res.status === 429) {
      return { success: false, error: data?.error || 'Too many login attempts. Please try again shortly.' };
    }
  } catch {
    return { success: false, error: 'Could not reach the server. Please check your connection and try again.' };
  }

  // Failed login (invalid credentials)
  const { locked, remainingSeconds, attempts } = recordFailedAttempt();
  const attemptsLeft = Math.max(0, MAX_FAILED_ATTEMPTS - attempts);

  if (locked) {
    return {
      success: false,
      error: `Too many invalid attempts! Portal locked for ${remainingSeconds} seconds to prevent brute-force intrusion.`,
      lockedSeconds: remainingSeconds,
      attemptsLeft: 0,
    };
  }

  return {
    success: false,
    error: `Invalid credentials. Please verify your admin username and password. (${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining)`,
    attemptsLeft,
  };
};
