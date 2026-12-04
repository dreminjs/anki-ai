import { Interest } from '../../../generated/prisma/client';

export interface IInterestsRepository {
  findAll(): Promise<Interest[]>;
  findById(id: string): Promise<Interest | null>;
  findByUserId(userId: string): Promise<Interest[]>;
  create(data: any): Promise<Interest>;
  update(id: string, data: any): Promise<Interest>;
  delete(id: string): Promise<void>;
}
