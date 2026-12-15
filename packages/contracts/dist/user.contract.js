"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerateAffectionateNameEventSchema = exports.USER_PATTERNS = exports.USER_QUEUE = void 0;
const zod_1 = __importDefault(require("zod"));
exports.USER_QUEUE = "user_queue";
exports.USER_PATTERNS = {
    GENERATE_AFFECTIONATE_NAME: "user.generate-affectionate-name",
};
exports.GenerateAffectionateNameEventSchema = zod_1.default.object({
    userId: zod_1.default.uuid(),
    name: zod_1.default.string().trim().min(1),
    locale: zod_1.default.string().optional(),
});
