import z from "zod";

export const StorySlideSchema = z.object({
  text: z.string().max(400),
  index: z.number()
});

export const StorySchema = z.object({
  pagesCount: z.number(),
  previewImg: z.string(),
  usedTargetWords: z.array(z.string()),
  teaser: z.string().max(160),
  slides: z.array(StorySlideSchema),
});
