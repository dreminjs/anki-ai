"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorySchema = exports.StorySlideSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.StorySlideSchema = zod_1.default.object({
    text: zod_1.default.string().max(400),
    index: zod_1.default.number()
});
exports.StorySchema = zod_1.default.object({
    pagesCount: zod_1.default.number(),
    previewImg: zod_1.default.string(),
    usedTargetWords: zod_1.default.array(zod_1.default.string()),
    teaser: zod_1.default.string().max(160),
    slides: zod_1.default.array(exports.StorySlideSchema),
});
