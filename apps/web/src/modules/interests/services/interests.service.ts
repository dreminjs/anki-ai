import { apiClient } from '../../infra/api';
import type { InterestWithCategory } from '../models/interest.interface';

export const getInterests = async (): Promise<InterestWithCategory[]> => {
  const { data } = await apiClient.get<InterestWithCategory[]>('/interests');
  return data;
};
