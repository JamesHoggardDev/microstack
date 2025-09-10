export const API_BASE = import.meta.env.VITE_API_BASE as string;
export const CACHE_BASE = import.meta.env.VITE_CACHE_BASE as string;

export function authHeaders(token?: string) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function json<T = any>(res: Response): Promise<T> {
  const txt = await res.text();
  try { return JSON.parse(txt); } catch { throw new Error(txt || res.statusText); }
}
