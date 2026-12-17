"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SetupUserSchema = exports.SetupStarterPackSchema = exports.UpdateUserLanguageSchema = exports.CreateUserLanguageSchema = exports.UserSchema = exports.UserInfoSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const language_schema_1 = require("../language/language.schema");
exports.UserInfoSchema = zod_1.default.object({
    id: zod_1.default.string(),
    username: zod_1.default.string(),
    affectionateName: zod_1.default.string().nullable(),
    nativeLanguage: language_schema_1.LanguageSchema,
    timezone: zod_1.default.string(),
    uiLocale: zod_1.default.string(),
    reminderTime: zod_1.default.string().nullable(),
});
exports.UserSchema = zod_1.default.object({
    id: zod_1.default.uuid(),
    email: zod_1.default.email(),
    emailConfirmed: zod_1.default.boolean(),
    userInfo: exports.UserInfoSchema.nullable(),
});
exports.CreateUserLanguageSchema = zod_1.default.object({
    languageId: zod_1.default.uuid(),
    selfAssessed: language_schema_1.CefrLevelSchema,
    dailyRepeatWordsLimit: zod_1.default.number().int().min(1),
});
exports.UpdateUserLanguageSchema = zod_1.default.object({
    selfAssessed: language_schema_1.CefrLevelSchema,
    dailyRepeatWordsLimit: zod_1.default.number().int().min(1).optional(),
});
exports.SetupStarterPackSchema = zod_1.default.object({
    cardPackId: zod_1.default.uuid(),
    excludedCardIds: zod_1.default.array(zod_1.default.uuid()).optional(),
});
exports.SetupUserSchema = zod_1.default.object({
    username: zod_1.default.string().min(1),
    nativeLanguageId: zod_1.default.uuid(),
    timezone: zod_1.default.string().optional(),
    uiLocale: zod_1.default.string().optional(),
    reminderTime: zod_1.default.string().nullable().optional(),
    learningLanguage: exports.CreateUserLanguageSchema,
    userInterests: zod_1.default
        .array(zod_1.default.uuid())
        .min(3, "Select at least 3 interests")
        .max(10, "Select at most 10 interests")
        .refine((ids) => new Set(ids).size === ids.length, {
        message: "Interests must be unique",
    }),
    starterPacks: zod_1.default.array(exports.SetupStarterPackSchema).max(20).optional(),
});
