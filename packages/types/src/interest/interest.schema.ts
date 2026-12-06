import z from "zod";

export const CreateInterestSchema = z.object({
  name: z.string().min(1),
  key: z.string().min(1),
  interestCategoryId: z.string().uuid(),
});

export const InterestSchema = CreateInterestSchema.extend({
  id: z.uuid(),
})

export const UpdateInterestSchema = CreateInterestSchema.partial();

export const AttachUserInterestSchema = z.object({
  interestId: z.string().uuid(),
});

export const SetUserInterestsSchema = z.object({
  interests: z.array(AttachUserInterestSchema).max(5),
});
