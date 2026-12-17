import type {
  TAuthDto,
  TAuthResponse,
  TResendVerificationCodeDto,
  TStandartResponse,
  TVerificationCode,
} from 'types';
import { apiClient } from '../../infra/api';

export const login = async (dto: TAuthDto): Promise<TAuthResponse> => {
  const { data } = await apiClient.post<TAuthResponse>('/auth/login', dto);
  return data;
};

export const register = async (dto: TAuthDto): Promise<TStandartResponse> => {
  const { data } = await apiClient.post<TStandartResponse>(
    '/auth/register',
    dto,
  );
  return data;
};

export const confirmEmail = async (
  dto: TVerificationCode,
): Promise<TAuthResponse> => {
  const { data } = await apiClient.post<TAuthResponse>(
    '/auth/confirm-email',
    dto,
  );
  return data;
};

export const resendVerification = async (
  dto: TResendVerificationCodeDto,
): Promise<TStandartResponse> => {
  const { data } = await apiClient.post<TStandartResponse>(
    '/auth/resend-verification',
    dto,
  );
  return data;
};

export const logout = async (): Promise<void> => {
  await apiClient.delete('/auth/logout');
};

export const refreshToken = async (): Promise<void> => {
  await apiClient.get('/token');
};
