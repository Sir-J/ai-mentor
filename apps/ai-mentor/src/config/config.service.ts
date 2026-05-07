import * as fs from 'fs';
import * as path from 'path';

import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), 'apps/ai-mentor/.env') });
dotenv.config();

export class ConfigService {
  readonly openaiApiUrl: string;
  readonly openaiApiKey: string;
  readonly openaiModel: string;
  readonly databasePath: string;
  readonly systemPromptPath: string;

  constructor() {
    this.openaiApiUrl = process.env.OPENAI_API_URL ?? 'http://localhost:11434/v1';
    this.openaiApiKey = process.env.OPENAI_API_KEY ?? 'ollama';
    this.openaiModel = process.env.OPENAI_MODEL ?? 'llama3.2';
    this.databasePath = process.env.DATABASE_PATH ?? './mentor.db';
    this.systemPromptPath = process.env.SYSTEM_PROMPT_PATH ?? './system_prompt.txt';
  }

  loadSystemPrompt(): string {
    const absolutePath = path.resolve(process.cwd(), this.systemPromptPath);
    return fs.readFileSync(absolutePath, 'utf-8');
  }
}
