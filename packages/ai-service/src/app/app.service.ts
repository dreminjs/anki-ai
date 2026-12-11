import { Injectable } from '@nestjs/common';
import Groq from 'groq-sdk';

@Injectable()
export class AppService {
  private ai: Groq;

  constructor() {
    this.ai = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  prompt() {
    return this.ai.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: 'hello',
        },
        {
          role: 'system',
          content: `\nAlways respond with valid JSON only.`,
        },
      ],
      response_format: {
        type: 'json_object',
      },
      model: 'openai/gpt-oss-120b',
    });
  }
}
