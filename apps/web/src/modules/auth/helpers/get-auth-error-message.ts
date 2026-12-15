import { isAxiosError } from 'axios';

export const getAuthErrorMessage = (error: unknown, fallback: string): string =>
  isAxiosError<{ message?: string }>(error) && error.response?.data?.message
    ? error.response.data.message
    : fallback;
