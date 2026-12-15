import { Prisma } from "../../../generated/prisma/client";

export class CardPackQueryBuilder {
    private readonly where: Prisma.CardPackWhereInput = {};
    private cursorObj?: Prisma.CardPackWhereUniqueInput;
    private skipCount?: number;
    private takeCount?: number;

    withInterest(interestId?: string, interestIds?: string[]): this {
        if (interestIds?.length) {
            this.where.interestId = { in: interestIds };
        } else if (interestId) {
            this.where.interestId = interestId;
        }
        return this;
    }

    withPagination(cursor?: string, limit?: number): this {
        if (cursor) {
            this.cursorObj = { id: cursor };
            this.skipCount = 1;
        }
        if (limit !== undefined) {
            this.takeCount = limit;
        }
        return this;
    }

    build(): Prisma.CardPackFindManyArgs {
        return {
            where: this.where,
            ...(this.cursorObj
                ? { cursor: this.cursorObj, skip: this.skipCount }
                : {}),
            ...(this.takeCount !== undefined ? { take: this.takeCount } : {}),
            orderBy: { id: 'asc' },
        };
    }
}