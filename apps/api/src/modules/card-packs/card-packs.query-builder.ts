import { Prisma } from "../../../generated/prisma/client";

export class CardPackQueryBuilder {
    private readonly where: Prisma.CardPackWhereInput = {};
    private cursorObj?: Prisma.CardPackWhereUniqueInput;
    private skipCount?: number;
    private takeCount?: number;

    withInterest(interestId?: string, interestIds?: string[] | string): this {
        const normalizedIds = Array.isArray(interestIds)
            ? interestIds.flatMap((id) =>
                  id
                      .split(',')
                      .map((part) => part.trim())
                      .filter(Boolean),
              )
            : typeof interestIds === 'string'
              ? interestIds
                    .split(',')
                    .map((part) => part.trim())
                    .filter(Boolean)
              : [];

        if (normalizedIds.length > 0) {
            this.where.interestId = { in: normalizedIds };
        } else if (interestId) {
            this.where.interestId = interestId;
        }
        return this;
    }

    withPagination(cursor?: string, limit?: number | string): this {
        if (cursor) {
            this.cursorObj = { id: cursor };
            this.skipCount = 1;
        }
        if (limit !== undefined) {
            const parsedLimit = Number(limit);
            if (Number.isInteger(parsedLimit) && parsedLimit > 0) {
                this.takeCount = parsedLimit;
            }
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