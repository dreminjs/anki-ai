import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { TTokenResponse } from 'types';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';
const ACCESS_TOKEN_STORAGE_KEY = 'anki-ai-access-token';

let accessTokenMemory: string | null =
  typeof window !== 'undefined'
    ? window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
    : null;

export const getAccessToken = (): string | null => accessTokenMemory;

export const setAccessToken = (token: string | null): void => {
  accessTokenMemory = token;
  if (typeof window === 'undefined') return;

  if (token) {
    window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  }
};

export const clearAccessToken = (): void => {
  setAccessToken(null);
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const AUTH_SKIP_REFRESH_PATHS = new Set([
  '/auth/login',
  '/auth/register',
  '/token',
]);

const PUBLIC_AUTH_ROUTES = new Set(['/login', '/register']);

const redirectToLogin = (): void => {
  clearAccessToken();
  if (
    typeof window !== 'undefined' &&
    !PUBLIC_AUTH_ROUTES.has(window.location.pathname)
  ) {
    window.location.replace('/login');
  }
};

let refreshPromise: Promise<string> | null = null;

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const rawUrl = originalRequest?.url ?? '';
    const pathname = rawUrl.split('?')[0];

    if (pathname === '/token' && status === 401) {
      redirectToLogin();
      return Promise.reject(error);
    }

    const shouldSkip = AUTH_SKIP_REFRESH_PATHS.has(pathname);

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      shouldSkip
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = apiClient
          .get<TTokenResponse>('/token')
          .then(({ data }) => {
            setAccessToken(data.accessToken);
            return data.accessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newToken = await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      clearAccessToken();
      return Promise.reject(refreshError);
    }
  },
);
