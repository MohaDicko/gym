// src/utils/api.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function api<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(opts.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    ...opts,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Erreur inconnue' }));
    throw new Error(err.message || 'Erreur API');
  }

  return (await res.json()) as T;
}
