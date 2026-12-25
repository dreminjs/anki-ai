"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetCardPackDetailQuerySchema = exports.FindManyCardPacksQueryParamsSchema = exports.CuratedPackCategorySchema = exports.CardPackSortBySchema = void 0;
const zod_1 = __importDefault(require("zod"));
const api_schema_1 = require("../api/api.schema");
exports.CardPackSortBySchema = zod_1.default.enum(["id", "category"]);
exports.CuratedPackCategorySchema = zod_1.default.enum([
    "live_speech",
    "phrasal_verbs",
    "collocations",
    "media_books",
    "exams",
    "work_it",
    "travel_daily",
    "native_age",
]);
exports.FindManyCardPacksQueryParamsSchema = api_schema_1.PaginationQuerySchema.extend({
    interestId: zod_1.default.uuid().optional(),
    interestIds: zod_1.default.preprocess((value) => {
        if (typeof value === "string") {
            return value
                .split(",")
                .map((id) => id.trim())
                .filter(Boolean);
        }
        if (Array.isArray(value)) {
            return value;
        }
        return undefined;
    }, zod_1.default.array(zod_1.default.uuid()).optional()),
    interestCategoryId: zod_1.default.uuid().optional(),
    category: exports.CuratedPackCategorySchema.optional(),
    profileId: zod_1.default.uuid().optional(),
    languageId: zod_1.default.uuid().optional(),
    languageCode: zod_1.default.string().trim().min(2).max(10).optional(),
    level: zod_1.default.string().trim().min(1).max(10).optional(),
    sortBy: exports.CardPackSortBySchema.optional(),
});
exports.GetCardPackDetailQuerySchema = zod_1.default.object({
    profileId: zod_1.default.uuid().optional(),
});
