"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeneratedImageResultSchema = exports.GenerateWordIllustrationSchema = exports.GeneratePackCoverSchema = exports.GenerateStoryCoverSchema = exports.ImageAspectRatioSchema = exports.IMAGE_PATTERNS = exports.IMAGE_QUEUE = void 0;
const zod_1 = __importDefault(require("zod"));
exports.IMAGE_QUEUE = 'image_queue';
exports.IMAGE_PATTERNS = {
    GENERATE_STORY_COVER: 'image.story.cover.generate',
    GENERATE_WORD_ILLUSTRATION: 'image.word.illustration.generate',
    GENERATE_PACK_COVER: 'image.pack.cover.generate',
};
exports.ImageAspectRatioSchema = zod_1.default.enum(['1:1', '16:9', '4:3', '3:4']);
exports.GenerateStoryCoverSchema = zod_1.default.object({
    storyId: zod_1.default.string().min(1),
    title: zod_1.default.string().min(1),
    summary: zod_1.default.string().min(1),
    level: zod_1.default.string().optional(),
    mood: zod_1.default.string().optional(),
    aspectRatio: exports.ImageAspectRatioSchema.optional().default('16:9'),
});
exports.GeneratePackCoverSchema = zod_1.default.object({
    packKey: zod_1.default.string().min(1),
    title: zod_1.default.string().min(1),
    category: zod_1.default.string().min(1),
    sampleWords: zod_1.default.array(zod_1.default.string()).max(8).optional(),
    level: zod_1.default.string().optional(),
    aspectRatio: exports.ImageAspectRatioSchema.optional().default('1:1'),
});
exports.GenerateWordIllustrationSchema = zod_1.default.object({
    word: zod_1.default.string().min(1),
    meaning: zod_1.default.string().min(1),
    languageCode: zod_1.default.string().min(2),
    example: zod_1.default.string().optional(),
    partOfSpeech: zod_1.default.string().optional(),
    aspectRatio: exports.ImageAspectRatioSchema.optional().default('1:1'),
});
exports.GeneratedImageResultSchema = zod_1.default.object({
    key: zod_1.default.string().min(1),
    url: zod_1.default.string().min(1),
    mimeType: zod_1.default.string().min(1),
    promptUsed: zod_1.default.string().min(1),
    provider: zod_1.default.string().min(1),
});
