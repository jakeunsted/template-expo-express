/**
 * The web preview forgets the session when you reload. Browsers have nowhere safe for a page
 * to keep a refresh token, so if you want a real web app, use cookies from a server instead.
 */
const values = new Map<string, string>();

export const storage = {
  get: async (key: string): Promise<string | null> => values.get(key) ?? null,
  set: async (key: string, value: string): Promise<void> => void values.set(key, value),
  remove: async (key: string): Promise<void> => void values.delete(key),
};
