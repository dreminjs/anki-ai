var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { GeneratePackCoverSchema, GenerateStoryCoverSchema, GenerateWordIllustrationSchema, IMAGE_PATTERNS, } from 'contracts';
import { ImageGenerationService } from './image-generation.service.js';
let ImageGenerationController = class ImageGenerationController {
    imageGenerationService;
    constructor(imageGenerationService) {
        this.imageGenerationService = imageGenerationService;
    }
    async handleGenerateStoryCover(payload) {
        const dto = GenerateStoryCoverSchema.parse(payload);
        return this.imageGenerationService.generateStoryCover(dto);
    }
    async handleGenerateWordIllustration(payload) {
        const dto = GenerateWordIllustrationSchema.parse(payload);
        return this.imageGenerationService.generateWordIllustration(dto);
    }
    async handleGeneratePackCover(payload) {
        const dto = GeneratePackCoverSchema.parse(payload);
        return this.imageGenerationService.generatePackCover(dto);
    }
};
__decorate([
    MessagePattern(IMAGE_PATTERNS.GENERATE_STORY_COVER),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "handleGenerateStoryCover", null);
__decorate([
    MessagePattern(IMAGE_PATTERNS.GENERATE_WORD_ILLUSTRATION),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "handleGenerateWordIllustration", null);
__decorate([
    MessagePattern(IMAGE_PATTERNS.GENERATE_PACK_COVER),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ImageGenerationController.prototype, "handleGeneratePackCover", null);
ImageGenerationController = __decorate([
    Controller(),
    __metadata("design:paramtypes", [ImageGenerationService])
], ImageGenerationController);
export { ImageGenerationController };
//# sourceMappingURL=image-generation.controller.js.map