import { Injectable } from '@nestjs/common';
import { IInterestsRepository } from './interests.interface';
import { PrismaService } from '../prisma/prisma.service';
import { Interest } from '../../../generated/prisma/client';

@Injectable()
export class InterestsRepository implements IInterestsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Interest[]> {
    return this.prisma.interest.findMany();
  }

  async findById(id: string): Promise<Interest | null> {
    return this.prisma.interest.findUnique({
      where: { id },
    });
  }

  async findByUserId(userId: string): Promise<Interest[]> {
    return this.prisma.interest.findMany({
      where: {
        userInterestes: {
          some: { userId },
        },
      },
    });
  }

  async create(data: any): Promise<Interest> {
    return this.prisma.interest.create({
      data,
    });
  }

  async update(id: string, data: any): Promise<Interest> {
    return this.prisma.interest.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.interest.delete({
      where: { id },
    });
  }
}
