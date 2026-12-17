"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthResponseSchema = exports.TokenResponseSchema = exports.SetupAccountSchema = exports.ResendVerificationCodeSchema = exports.VerificationCodeSchema = exports.AuthSchema = void 0;
const user_schema_1 = require("../user/user.schema");
const zod_1 = __importDefault(require("zod"));
exports.AuthSchema = user_schema_1.UserSchema.pick({
    email: true,
}).extend({
    password: zod_1.default.string(),
});
exports.VerificationCodeSchema = zod_1.default.object({
    code: zod_1.default.string(),
});
exports.ResendVerificationCodeSchema = user_schema_1.UserSchema.pick({
    email: true,
});
exports.SetupAccountSchema = zod_1.default.object({
    languageId: zod_1.default.uuid(),
    nativeLanguageId: zod_1.default.uuid(),
    username: zod_1.default.string("required!")
});
exports.TokenResponseSchema = zod_1.default.object({
    message: zod_1.default.string(),
    accessToken: zod_1.default.string(),
});
exports.AuthResponseSchema = zod_1.default.object({
    user: user_schema_1.UserSchema,
    accessToken: zod_1.default.string().nullable(),
});
