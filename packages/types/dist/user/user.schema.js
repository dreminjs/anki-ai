"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserSchema = exports.UserInfoSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const language_schema_1 = require("../language/language.schema");
exports.UserInfoSchema = zod_1.default.object({
    id: zod_1.default.string(),
    username: zod_1.default.string(),
    nativeLanguage: language_schema_1.LanguageSchema,
    timezone: zod_1.default.string(),
    uiLocale: zod_1.default.string(),
    reminderTime: zod_1.default.string().nullable(),
});
exports.UserSchema = zod_1.default.object({
    id: zod_1.default.string(),
    email: zod_1.default.string(),
    emailConfirmed: zod_1.default.boolean(),
    userInfo: exports.UserInfoSchema.nullable(),
});
