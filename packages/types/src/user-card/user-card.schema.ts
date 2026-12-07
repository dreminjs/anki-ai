import z from "zod";

const swipeDirSchema = z.enum(["RIGHT", "LEFT"])

export const CreateUserCardReviewSchema = z.object({
  userCardId: z.uuid(),
  swipeDir: swipeDirSchema,
  answerMs: z.number(),
  clientEventId: z.uuid()
})
