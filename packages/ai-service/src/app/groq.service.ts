import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import Groq from 'groq-sdk';
import { AiService, GenerateJsonOptions } from './app.interface.js';
import z from 'zod';
import OpenAI from 'openai';
@Injectable()
export class GroqService implements AiService {
  private ai: OpenAI;
  private defaultModel = '~recursive/flint-latest:free';
  private logger = new Logger(GroqService.name)
  constructor() {

    this.ai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: `blabla`,
      defaultHeaders: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
    });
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

      this.logger.log(parsed)

      return parsed
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to parse or validate AI JSON response',
      );
    }
  }
}
1
