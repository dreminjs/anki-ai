var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PollinationsImageProvider_1;
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
const ASPECT_RATIO_DIMENSIONS = {
    '1:1': { width: 768, height: 768 },
    '16:9': { width: 1024, height: 576 },
    '4:3': { width: 896, height: 672 },
    '3:4': { width: 672, height: 896 },
};
let PollinationsImageProvider = PollinationsImageProvider_1 = class PollinationsImageProvider {
    configService;
    logger = new Logger(PollinationsImageProvider_1.name);
    model;
    baseUrl;
    apiKey;
    providerName;
    constructor(configService) {
        this.configService = configService;
        this.model = this.configService.get('POLLINATIONS_MODEL', 'flux');
        this.baseUrl = this.configService
            .get('POLLINATIONS_BASE_URL', 'https://image.pollinations.ai')
            .replace(/\/+$/, '');
        this.apiKey = this.configService.get('POLLINATIONS_API_KEY', '');
        this.providerName = `pollinations:${this.model}`;
    }
    async generate(request) {
        const { width, height } = ASPECT_RATIO_DIMENSIONS[request.aspectRatio] ??
            ASPECT_RATIO_DIMENSIONS['1:1'];
        const params = new URLSearchParams({
            width: String(width),
            height: String(height),
            model: this.model,
            nologo: 'true',
            enhance: 'false',
        });
        const url = `${this.baseUrl}/prompt/${encodeURIComponent(request.prompt)}?${params.toString()}`;
        const headers = {};
        if (this.apiKey) {
            headers.Authorization = `Bearer ${this.apiKey}`;
        }
        const response = await fetch(url, {
            method: 'GET',
            headers,
            signal: AbortSignal.timeout(45_000),
        });
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.error(`Pollinations API failed (${response.status}): ${errorText.slice(0, 300)}`);
            throw new Error(`Pollinations API error: ${response.status}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const mimeType = response.headers.get('content-type') || 'image/jpeg';
        if (arrayBuffer.byteLength === 0) {
            throw new Error('Pollinations API returned empty image body');
        }
        return {
            buffer: Buffer.from(arrayBuffer),
            mimeType,
            provider: this.providerName,
        };
    }
};
PollinationsImageProvider = PollinationsImageProvider_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], PollinationsImageProvider);
export { PollinationsImageProvider };
//# sourceMappingURL=pollinations-image.provider.js.map