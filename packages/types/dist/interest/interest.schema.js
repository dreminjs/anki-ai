"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SetUserInterestsSchema = exports.AttachUserInterestSchema = exports.UpdateInterestSchema = exports.InterestSchema = exports.CreateInterestSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.CreateInterestSchema = zod_1.default.object({
    name: zod_1.default.string().min(1),
    key: zod_1.default.string().min(1),
    interestCategoryId: zod_1.default.string().uuid(),
});
exports.InterestSchema = exports.CreateInterestSchema.extend({
    id: zod_1.default.uuid(),
});
exports.UpdateInterestSchema = exports.CreateInterestSchema.partial();
exports.AttachUserInterestSchema = zod_1.default.object({
    interestId: zod_1.default.string().uuid(),
});
exports.SetUserInterestsSchema = zod_1.default.object({
    interests: zod_1.default.array(exports.AttachUserInterestSchema).max(5),
});
