/// <reference types="vite/client" />

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const TOKEN_KEY = 'bharatcrm_access_token';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  orgId: string;
};

type AuthResponse = {
  access_token: string;
  user: AuthUser;
};

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function buildHeaders(headers?: HeadersInit): HeadersInit {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };
}

async function request<T>(
  url: string,
  options?: RequestInit,
  withAuth = true,
): Promise<T> {
  const res = await fetch(`${BASE_URL}${url}`, {
    credentials: 'include',
    headers: withAuth ? buildHeaders(options?.headers) : options?.headers,
    ...options,
  });

  if (!res.ok) {
    if (res.status === 401) clearToken();
    throw new Error(await res.text());
  }

  return res.json();
}

async function publicPost<T>(url: string, body: unknown) {
  return request<T>(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    false,
  );
}

export const authClient = {
  async login(email: string, password: string) {
    const data = await publicPost<AuthResponse>('/auth/login', { email, password });
    setToken(data.access_token);
    return data.user;
  },
  async registerCompany(input: {
    companyName: string;
    name: string;
    email: string;
    password: string;
  }) {
    const data = await publicPost<AuthResponse>('/auth/register-company', input);
    setToken(data.access_token);
    return data.user;
  },
  async acceptInvite(email: string, password: string) {
    return publicPost<AuthUser>('/auth/accept-invite', { email, password });
  },
  async me() {
    return request<AuthUser>('/auth/me');
  },
  logout() {
    clearToken();
  },
  hasToken() {
    return Boolean(getToken());
  },
};

export const apiClient = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, body: any) =>
    request<T>(url, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(url: string, body: any) =>
    request<T>(url, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(url: string) =>
    request<T>(url, { method: 'DELETE' }),
};
