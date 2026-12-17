import type { TLanguage, TSetupUserDto, TUser } from 'types';
import { apiClient } from '../../infra/api';

export const getMe = async (): Promise<TUser> => {
  const { data } = await apiClient.get<TUser>('/user/me');
  return data;
};

export const setupProfile = async (dto: TSetupUserDto): Promise<TUser> => {
  const { data } = await apiClient.post<TUser>('/user/setup', dto);
  return data;
};

export const getAvailableLanguages = async (): Promise<TLanguage[]> => {
  const { data } = await apiClient.get<TLanguage[]>(
    '/user/languages/available',
  );
  return data;
};
