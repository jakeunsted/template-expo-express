import type { AuthResponse } from '@app/shared';
import { beforeEach, expect, it, vi } from 'vitest';

const stored = new Map<string, string>();
vi.mock('@/lib/config', () => ({ API_URL: 'http://api.test' }));
vi.mock('@/lib/storage', () => ({
  storage: {
    get: async (key: string) => stored.get(key) ?? null,
    set: async (key: string, value: string) => void stored.set(key, value),
    remove: async (key: string) => void stored.delete(key),
  },
}));

const user = { id: '1', name: 'Ada', email: 'ada@example.com' };
/** A pretend API that, like the real one, accepts each refresh token once. */
let current: AuthResponse;
let calls: string[];
let offline: boolean;
let beforeRefreshReply: () => Promise<unknown>;

const reply = (status: number, body?: unknown) =>
  new Response(status === 204 ? null : JSON.stringify(body), { status });

const issue = (n: number): AuthResponse => ({
  user,
  accessToken: `access-${n}`,
  refreshToken: `refresh-${n}`,
  expiresIn: 600,
});

async function fakeApi(url: string, init: RequestInit): Promise<Response> {
  if (offline) throw new TypeError('Network request failed');
  const path = url.replace('http://api.test', '');
  calls.push(path);

  if (path === '/auth/logout') return reply(204);
  if (path === '/auth/refresh') {
    if (JSON.parse(String(init.body)).refreshToken !== current.refreshToken) return reply(401, { message: 'Session expired' });
    current = issue(calls.length + 1);
    const answer = current;
    await beforeRefreshReply();
    return reply(200, answer);
  }
  const { Authorization } = init.headers as Record<string, string>;
  return Authorization === `Bearer ${current.accessToken}` ? reply(200, []) : reply(401, { message: 'no' });
}

async function start(saved: object | null = { user, refreshToken: 'refresh-1' }) {
  if (saved) stored.set('session', JSON.stringify(saved));
  const session = await import('@/lib/session');
  await session.restoreSession();
  return session;
}

beforeEach(() => {
  vi.resetModules();
  stored.clear();
  current = issue(1);
  calls = [];
  offline = false;
  beforeRefreshReply = async () => {};
  vi.stubGlobal('fetch', fakeApi);
});

const refreshes = () => calls.filter((path) => path === '/auth/refresh').length;

it('shares one refresh between simultaneous requests and saves the new token', async () => {
  const { request } = await start();
  await Promise.all([1, 2, 3].map(() => request('GET', '/notes')));
  expect(refreshes()).toBe(1);
  expect(JSON.parse(stored.get('session')!).refreshToken).toBe(current.refreshToken);
});

it('renews once when the API refuses a token early', async () => {
  const { request } = await start();
  await request('GET', '/notes');
  current = { ...current, accessToken: 'revoked-the-old-one' };
  await Promise.all([request('GET', '/notes'), request('GET', '/notes')]);
  expect(refreshes()).toBe(2);
});

it('signs out when the session has ended', async () => {
  const { request, getUser } = await start({ user, refreshToken: 'too-old' });
  await expect(request('GET', '/notes')).rejects.toMatchObject({ status: 401 });
  expect(getUser()).toBeNull();
  expect(stored.has('session')).toBe(false);
});

it('stays signed in while offline', async () => {
  offline = true;
  const { request, getUser } = await start();
  await expect(request('GET', '/notes')).rejects.toMatchObject({ status: 0 });
  expect(getUser()).toEqual(user);
});

it('does not sign someone back in if they sign out during a refresh', async () => {
  const { request, logout, getUser } = await start();
  beforeRefreshReply = logout;
  await expect(request('GET', '/notes')).rejects.toMatchObject({ status: 401 });
  expect(getUser()).toBeNull();
  expect(stored.has('session')).toBe(false);
});
