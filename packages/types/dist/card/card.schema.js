"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUserCardsFromPackSchema = exports.UpdateUserCardSchema = exports.AddPackToUserCardsSchema = exports.CreateUserCardSchema = exports.UserCardStatusSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.UserCardStatusSchema = zod_1.default.enum(["NEW", "LEARNING", "REVIEW"]);
exports.CreateUserCardSchema = zod_1.default.object({
    cardId: zod_1.default.string().uuid(),
    userLanguageId: zod_1.default.string().uuid(),
});
exports.AddPackToUserCardsSchema = zod_1.default.object({
    userLanguageId: zod_1.default.string().uuid(),
});
exports.UpdateUserCardSchema = zod_1.default.object({
    meaning: zod_1.default.string().min(1).optional(),
    word: zod_1.default.string().min(1).optional(),
    successDays: zod_1.default.number().int().min(0).optional(),
    status: exports.UserCardStatusSchema.optional(),
    lastSuccessDay: zod_1.default.iso.datetime().nullable().optional(),
});
exports.AddUserCardsFromPackSchema = zod_1.default.object({
    cardPackId: zod_1.default.uuid(),
    cards: zod_1.default.array(zod_1.default.uuid()).min(1),
});
