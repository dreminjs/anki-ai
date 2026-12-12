"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnrichCustomWordEventSchema = exports.LEXEME_PATTERNS = exports.LEXEME_QUEUE = void 0;
const zod_1 = __importDefault(require("zod"));
exports.LEXEME_QUEUE = "lexeme_queue";
exports.LEXEME_PATTERNS = {
    ENRICH_CUSTOM_WORD: "lexeme.enrich-custom-word",
};
exports.EnrichCustomWordEventSchema = zod_1.default.object({
    userCardId: zod_1.default.uuid(),
    userLanguageId: zod_1.default.uuid(),
    word: zod_1.default.string(),
    userTranslation: zod_1.default.string(),
    targetLanguageCode: zod_1.default.string(),
    nativeLanguageCode: zod_1.default.string(),
});
