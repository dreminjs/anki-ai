"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerateAffectionateNameResultSchema = exports.GenerateAffectionateNameSchema = exports.GenerateStorySchema = exports.AI_PATTERNS = exports.AI_QUEUE = void 0;
const zod_1 = __importDefault(require("zod"));
exports.AI_QUEUE = "ai_queue";
exports.AI_PATTERNS = {
    STORY_GENERATE: "story.generate",
    CHECK_WORD_CORRECTNESS: "card.word.check-correctness",
    GENERATE_AFFECTIONATE_NAME: "user.name.affectionate",
};
exports.GenerateStorySchema = zod_1.default.object({
    level: zod_1.default.string(),
    topic: zod_1.default.string(),
    targetWords: zod_1.default.array(zod_1.default.string()),
    sourceFact: zod_1.default.string().optional(),
});
exports.GenerateAffectionateNameSchema = zod_1.default.object({
    name: zod_1.default.string().trim().min(1),
    locale: zod_1.default.string().optional(),
});
exports.GenerateAffectionateNameResultSchema = zod_1.default.object({
    affectionateName: zod_1.default.string().min(1),
});
// export type TSendVerificationMailDto = z.infer<typeof SendVerificationMailSchema>
