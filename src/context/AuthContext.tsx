/**
 * Local authentication for the demo.
 *
 * Accounts live in AsyncStorage on the device, with passwords stored as a
 * salted SHA-256 hash (never in plain text). Replace the functions below with
 * Firebase Auth or Supabase Auth calls to use a real backend; the screens
 * only depend on the `useAuth()` interface.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const USERS_KEY = 'petguard/users/v1';
const SESSION_KEY = 'petguard/session/v1';

export type User = { id: string; name: string; email: string; createdAt: number };
type StoredUser = User & { salt: string; passwordHash: string };

export const DEMO_ACCOUNT = { name: 'Demo Owner', email: 'demo@petguard.app', password: 'petguard123' };

type AuthCtx = {
  user: User | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInDemo: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export const normaliseEmail = (e: string) => e.trim().toLowerCase();
export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

const hash = (salt: string, password: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);

async function loadUsers(): Promise<Record<string, StoredUser>> {
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const publicUser = ({ id, name, email, createdAt }: StoredUser): User => ({ id, name, email, createdAt });

/** Small delay so loading states are visible, like a real network call. */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class AuthError extends Error {}

async function createAccount(name: string, email: string, password: string): Promise<StoredUser> {
  const users = await loadUsers();
  const key = normaliseEmail(email);
  if (users[key]) throw new AuthError('An account with this email already exists. Try logging in.');
  const salt = Crypto.randomUUID();
  const stored: StoredUser = {
    id: Crypto.randomUUID(),
    name: name.trim(),
    email: key,
    createdAt: Date.now(),
    salt,
    passwordHash: await hash(salt, password),
  };
  users[key] = stored;
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
  return stored;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  // Restore the saved session.
  useEffect(() => {
    (async () => {
      try {
        const email = await AsyncStorage.getItem(SESSION_KEY);
        if (email) {
          const users = await loadUsers();
          if (users[email]) setUser(publicUser(users[email]));
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const startSession = useCallback(async (u: StoredUser) => {
    await AsyncStorage.setItem(SESSION_KEY, u.email);
    setUser(publicUser(u));
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      await wait(500);
      const users = await loadUsers();
      const u = users[normaliseEmail(email)];
      if (!u || (await hash(u.salt, password)) !== u.passwordHash) {
        throw new AuthError('Incorrect email or password.');
      }
      await startSession(u);
    },
    [startSession],
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      await wait(600);
      await startSession(await createAccount(name, email, password));
    },
    [startSession],
  );

  const signInDemo = useCallback(async () => {
    await wait(400);
    const users = await loadUsers();
    const existing = users[DEMO_ACCOUNT.email];
    await startSession(existing ?? (await createAccount(DEMO_ACCOUNT.name, DEMO_ACCOUNT.email, DEMO_ACCOUNT.password)));
  }, [startSession]);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, ready, signIn, signUp, signInDemo, signOut }), [user, ready, signIn, signUp, signInDemo, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** 0 to 4 password strength score with a label. */
export function passwordStrength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score: pw ? score : 0, label: pw ? labels[score] : '' };
}
