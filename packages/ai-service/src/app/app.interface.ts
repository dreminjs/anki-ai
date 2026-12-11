import z from 'zod';

export interface GenerateJsonOptions<T extends z.ZodTypeAny> {
  system: string;
  user: string;
  schema: T;
  temperature?: number;
  model?: string;
}

export interface IRangeWords {
  down: number;
  up: number;
}

export interface IBuildStoryPromptParams {
  level: string;
  topic: string;
  targetWords: string[];
  sourceFact?: string;
  rangeWords: IRangeWords;
}

export interface AiService {
  generateJson<TSchema extends z.ZodTypeAny>(
    options: GenerateJsonOptions<TSchema>,
  ): Promise<z.infer<TSchema>>;
}
