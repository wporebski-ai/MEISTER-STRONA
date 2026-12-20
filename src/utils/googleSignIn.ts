import type { Auth, User } from 'firebase/auth';

/**
 * Public Firebase web config of the Meister project (identical to the one shipped inside
 * meister.apk — it is an identifier, not a secret; security comes from the server verifying
 * Google ID tokens and from the Owner's tester allowlist).
 */
const FIREBASE_WEB_CONFIG = {
  apiKey: 'AIzaSyDJQEFypBXMHUs3dHO_eR0y7S9LmKaJZ7o',
  authDomain: 'gen-lang-client-0581966782.firebaseapp.com',
  projectId: 'gen-lang-client-0581966782',
  appId: '1:897061594634:web:d9e1e8e0f2c238ab9061f3',
};

const REDIRECT_FLAG_KEY = 'meister_google_redirect_pending';

export interface GoogleSessionUser {
  email: string;
  displayName: string | null;
}

let authPromise: Promise<Auth> | null = null;

/** Lazy-loads Firebase Auth only when the visitor actually wants to sign up (keeps LCP fast). */
function loadAuth(): Promise<Auth> {
  if (!authPromise) {
    authPromise = (async () => {
      const [{ initializeApp, getApps }, { getAuth }] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
      ]);
      const app = getApps()[0] ?? initializeApp(FIREBASE_WEB_CONFIG);
      return getAuth(app);
    })();
  }
  return authPromise;
}

function toSessionUser(user: User | null): GoogleSessionUser | null {
  if (!user?.email) return null;
  return { email: user.email, displayName: user.displayName };
}

/** Human-readable Polish message for typical Google sign-in failures. */
export function describeGoogleSignInError(err: unknown): string {
  const code = (err as { code?: string } | null)?.code ?? '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Okno logowania zostało zamknięte — kliknij ponownie, gdy będziesz gotowy.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Logowanie na tej stronie nie jest jeszcze włączone. Spróbuj ponownie później.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Brak połączenia z internetem — spróbuj ponownie.';
  }
  return 'Nie udało się zalogować kontem Google. Spróbuj ponownie.';
}

/** Opens the Google account picker (popup; falls back to full-page redirect if blocked). */
export async function signInWithGoogle(): Promise<GoogleSessionUser | null> {
  const auth = await loadAuth();
  const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = await import('firebase/auth');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await signInWithPopup(auth, provider);
    return toSessionUser(result.user);
  } catch (err) {
    const code = (err as { code?: string } | null)?.code ?? '';
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      sessionStorage.setItem(REDIRECT_FLAG_KEY, '1');
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

/**
 * Restores an existing session on page load — but only touches Firebase if the visitor
 * already started a sign-in before (redirect flow), so first-time visitors load 0 KB extra.
 */
export async function restoreGoogleSessionIfAny(): Promise<GoogleSessionUser | null> {
  if (sessionStorage.getItem(REDIRECT_FLAG_KEY) !== '1') return null;
  sessionStorage.removeItem(REDIRECT_FLAG_KEY);
  const auth = await loadAuth();
  const { getRedirectResult } = await import('firebase/auth');
  const result = await getRedirectResult(auth).catch(() => null);
  return toSessionUser(result?.user ?? auth.currentUser);
}

/** Fresh Google ID token for the waitlist proxy (server reads the email from it). */
export async function getGoogleIdToken(): Promise<string | null> {
  const auth = await loadAuth();
  return auth.currentUser ? auth.currentUser.getIdToken() : null;
}

export async function signOutGoogle(): Promise<void> {
  const auth = await loadAuth();
  const { signOut } = await import('firebase/auth');
  await signOut(auth);
}
