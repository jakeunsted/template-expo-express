import { useSyncExternalStore } from 'react';
import { getUser, isLoading, subscribe } from './session';

/** Who is signed in. Re-renders when that changes. */
export function useSession() {
  const user = useSyncExternalStore(subscribe, getUser, getUser);
  return { user: user ?? null, loading: isLoading() };
}
