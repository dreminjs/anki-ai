import z from "zod";
import { StorySchema, StorySlideSchema } from "./texts.schema";
export type TStory = z.infer<typeof StorySchema>;
export type TStodySlide = z.infer<typeof StorySlideSchema>;
//# sourceMappingURL=texts.interface.d.ts.map