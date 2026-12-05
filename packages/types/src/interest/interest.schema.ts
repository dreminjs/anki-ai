import z from "zod";

// export const CefrLevelSchema = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);

export const CreateInterestSchema = z.object({
  name: z.string().min(1),
  key: z.string().min(1),
  interestCategoryId: z.string().uuid(),
});

export const UpdateInterestSchema = CreateInterestSchema.partial();

export const AttachUserInterestSchema = z.object({
  interestId: z.string().uuid(),
});

export const SetUserInterestsSchema = z.object({
  interests: z.array(AttachUserInterestSchema).max(5),
});
