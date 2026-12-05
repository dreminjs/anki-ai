"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendVerificationMailSchema = exports.MAIL_PATTERNS = exports.MAIL_QUEUE = void 0;
const zod_1 = __importDefault(require("zod"));
exports.MAIL_QUEUE = 'mail_queue';
exports.MAIL_PATTERNS = {
    SEND_VERIFICATION: 'mail.send_verification',
};
exports.SendVerificationMailSchema = zod_1.default.object({
    email: zod_1.default.email(),
    code: zod_1.default.string().min(6),
});
