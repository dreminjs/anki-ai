var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CloudflareImageProvider_1;
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
let CloudflareImageProvider = CloudflareImageProvider_1 = class CloudflareImageProvider {
    configService;
    logger = new Logger(CloudflareImageProvider_1.name);
    accountId;
    apiToken;
    model;
    quotaExhaustedUntilMs = 0;
    providerName;
    constructor(configService) {
        this.configService = configService;
        this.accountId = this.configService
            .get('CLOUDFLARE_ACCOUNT_ID', '')
            .trim();
        this.apiToken = this.configService
            .get('CLOUDFLARE_API_TOKEN', '')
            .trim();
        this.model = this.configService
            .get('CLOUDFLARE_IMAGE_MODEL', '@cf/black-forest-labs/flux-1-schnell')
            .trim();
        this.providerName = `cloudflare:${this.model}`;
    }
    getNextUtcMidnightMs() {
        const now = new Date();
        return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 5, 0);
    }
    async generate(request) {
        if (!this.accountId || !this.apiToken) {
            throw new Error('CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN must be configured for image-service');
        }
        if (Date.now() < this.quotaExhaustedUntilMs) {
            throw new Error('Cloudflare Workers AI daily quota exhausted — paused until 00:05 UTC');
        }
        const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(this.accountId)}/ai/run/${this.model}`;
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${this.apiToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                prompt: `${request.prompt} Aspect ratio: ${request.aspectRatio}.`,
            }),
            signal: AbortSignal.timeout(45_000),
        });
        if (!response.ok) {
            const errorText = await response.text();
            if (response.status === 429 &&
                (errorText.includes('4006') ||
                    errorText.toLowerCase().includes('daily free allocation'))) {
                this.quotaExhaustedUntilMs = this.getNextUtcMidnightMs();
                this.logger.warn(`Cloudflare Workers AI daily neuron quota exhausted (429). Pausing image generation until ${new Date(this.quotaExhaustedUntilMs).toISOString()}.`);
            }
            else {
                this.logger.error(`Cloudflare Workers AI failed (${response.status}): ${errorText.slice(0, 400)}`);
            }
            throw new Error(`Cloudflare Workers AI error: ${response.status}`);
        }
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
            const payload = (await response.json());
            const base64Image = payload.result?.image;
            if (!base64Image) {
                this.logger.error(`Cloudflare Workers AI returned no image: ${JSON.stringify(payload.errors ?? payload).slice(0, 300)}`);
                throw new Error('Cloudflare Workers AI returned no image payload');
            }
            return {
                buffer: Buffer.from(base64Image, 'base64'),
                mimeType: 'image/jpeg',
                provider: this.providerName,
            };
        }
        const arrayBuffer = await response.arrayBuffer();
        if (arrayBuffer.byteLength === 0) {
            throw new Error('Cloudflare Workers AI returned empty image body');
        }
        return {
            buffer: Buffer.from(arrayBuffer),
            mimeType: contentType || 'image/png',
            provider: this.providerName,
        };
    }
};
CloudflareImageProvider = CloudflareImageProvider_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], CloudflareImageProvider);
export { CloudflareImageProvider };
//# sourceMappingURL=cloudflare-image.provider.js.map