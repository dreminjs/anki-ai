"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateUserCardReviewSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const swipeDirSchema = zod_1.default.enum(["RIGHT", "LEFT"]);
exports.CreateUserCardReviewSchema = zod_1.default.object({
    userCardId: zod_1.default.uuid(),
    swipeDir: swipeDirSchema,
    answerMs: zod_1.default.number(),
    clientEventId: zod_1.default.uuid()
});
