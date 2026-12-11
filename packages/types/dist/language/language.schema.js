"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartOfSpeechSchema = exports.CefrLevelSchema = exports.LanguageSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.LanguageSchema = zod_1.default.object({
    id: zod_1.default.string(),
    code: zod_1.default.string(),
    name: zod_1.default.string(),
});
exports.CefrLevelSchema = zod_1.default.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);
exports.PartOfSpeechSchema = zod_1.default.enum([
    "noun",
    "verb",
    "adjective",
    "adverb",
    "phrase",
    "other",
]);
