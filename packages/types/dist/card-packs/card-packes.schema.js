"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FindManyCardPacksQueryParamsSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const api_schema_1 = require("../api/api.schema");
exports.FindManyCardPacksQueryParamsSchema = api_schema_1.PaginationQuerySchema.extend({
    interestId: zod_1.default.uuid().optional(),
});
