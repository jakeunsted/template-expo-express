import type { ApiError, AuthResponse, LoginInput, RegisterInput, User } from '@app/shared';
import { API_URL } from './config';
import { storage } from './storage';

const STORAGE_KEY = 'session';
const TIMEOUT_MS = 15_000;
/** Renew a little early so a token never expires on its way to the API. */
const EXPIRY_MARGIN_MS = 15_000;

interface Session {
  user: User;
  refreshToken: string;
}

export class RequestError extends Error {
  /** The HTTP status, or 0 when the API could not be reached. */
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** `undefined` until storage has been read, then `null` when signed out. */
let session: Session | null | undefined;
let accessToken: { value: string; expiresAt: number } | null = null;
let refreshing: Promise<string> | null = null;
const listeners = new Set<() => void>();

export const getUser = (): User | null | undefined => session && session.user;
export const isLoading = (): boolean => session === undefined;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

async function setSession(next: AuthResponse | null): Promise<void> {
  // Save first. The old refresh token is already used up, so losing the new one would sign
  // the person out.
  if (next) {
    const stored: Session = { user: next.user, refreshToken: next.refreshToken };
    await storage.set(STORAGE_KEY, JSON.stringify(stored));
    session = stored;
    accessToken = {
      value: next.accessToken,
      expiresAt: Date.now() + next.expiresIn * 1000 - EXPIRY_MARGIN_MS,
    };
  } else {
    session = null;
    accessToken = null;
    await storage.remove(STORAGE_KEY);
  }
  listeners.forEach((listener) => listener());
}

/** Read the saved session when the app starts. Works offline. */
export async function restoreSession(): Promise<void> {
  try {
    session = JSON.parse((await storage.get(STORAGE_KEY)) ?? 'null') as Session | null;
  } catch {
    session = null;
  }
  listeners.forEach((listener) => listener());
}

async function send<T>(method: string, path: string, body?: object, token?: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(API_URL + path, {
      method,
      signal: controller.signal,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
    if (response.status === 204) return undefined as T;

    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      throw new RequestError(response.status, (data as ApiError | null)?.message ?? 'Something went wrong');
    }
    return data as T;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(0, 'Could not reach the server. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}

async function refresh(): Promise<string> {
  const current = session;
  if (!current) throw new RequestError(401, 'Sign in to continue');

  try {
    const next = await send<AuthResponse>('POST', '/auth/refresh', { refreshToken: current.refreshToken });
    // The person signed out while this was on its way. Do not sign them back in.
    if (session !== current) {
      void send('POST', '/auth/logout', { refreshToken: next.refreshToken }).catch(() => {});
      throw new RequestError(401, 'Sign in to continue');
    }
    await setSession(next);
    return next.accessToken;
  } catch (error) {
    // Only a clear "no" ends the session. Being offline does not.
    if (error instanceof RequestError && error.status === 401 && session === current) {
      await setSession(null);
    }
    throw error;
  }
}

/** Each refresh token works once, so everything that needs a new one shares a single call. */
function refreshOnce(): Promise<string> {
  refreshing ??= refresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** Call the API as the signed-in person. */
export async function request<T>(method: string, path: string, body?: object): Promise<T> {
  const token =
    accessToken && accessToken.expiresAt > Date.now() ? accessToken.value : await refreshOnce();

  try {
    return await send<T>(method, path, body, token);
  } catch (error) {
    if (!(error instanceof RequestError) || error.status !== 401) throw error;
    // The API refused a token we thought was good. Try once more with a new one, unless
    // another request has already fetched it.
    const newer = accessToken && accessToken.value !== token ? accessToken.value : await refreshOnce();
    return send<T>(method, path, body, newer);
  }
}

export async function login(input: LoginInput): Promise<void> {
  await setSession(await send<AuthResponse>('POST', '/auth/login', input));
}

export async function register(input: RegisterInput): Promise<void> {
  await setSession(await send<AuthResponse>('POST', '/auth/register', input));
}

export async function logout(): Promise<void> {
  const refreshToken = session?.refreshToken;
  await setSession(null);
  // Signing out must work offline too. The session on the server then runs out by itself.
  if (refreshToken) await send('POST', '/auth/logout', { refreshToken }).catch(() => {});
}
