import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import Groq from 'groq-sdk';
import { AiService, GenerateJsonOptions } from './app.interface.js';
import z from 'zod';
import OpenAI from 'openai';
const DEFAULT_AI_TIMEOUT_MS = Number(process.env.AI_REQUEST_TIMEOUT_MS ?? 25_000);

@Injectable()
export class GroqService implements AiService {
  private ai: OpenAI;
  private defaultModel = 'models/gemini-3.5-flash-lite';
  private logger = new Logger(GroqService.name);
  constructor() {

    this.ai = new OpenAI({
      baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
      apiKey: process.env.GEMINI_API_KEY,
      timeout: DEFAULT_AI_TIMEOUT_MS,
    })
  }

  async generateJson<T extends z.ZodTypeAny>({
    system,
    user,
    schema,
    temperature = 0.4,
    model = this.defaultModel,
  }: GenerateJsonOptions<T>): Promise<z.infer<T>> {
    const completion = await this.ai.chat.completions.create({
      model,
      temperature,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `${system}\nAlways respond with valid JSON only.`,
        },
        { role: 'user', content: user },
      ],
    });


    const raw = completion.choices[0]?.message?.content;
    if (!raw) {
      throw new InternalServerErrorException('Empty response from Groq');
    }

    try {
      const parsed = JSON.parse(raw);
      return schema.parse(parsed);
    } catch (error) {
      this.logger.warn(
        `AI response validation failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new InternalServerErrorException(
        'Failed to parse or validate AI JSON response',
      );
    }
  }
}
