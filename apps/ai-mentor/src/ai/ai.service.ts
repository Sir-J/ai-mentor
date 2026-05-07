import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

import { ConfigService } from '../config/config.service';

@Injectable()
export class AiService {
  private client: OpenAI | null = null;
  private systemPrompt: string | null = null;

  constructor(private readonly config: ConfigService) {}

  private getClient(): OpenAI {
    if (!this.client) {
      this.client = new OpenAI({
        apiKey: this.config.openaiApiKey,
        baseURL: this.config.openaiApiUrl,
      });
    }
    return this.client;
  }

  private getSystemPrompt(): string {
    if (!this.systemPrompt) {
      this.systemPrompt = this.config.loadSystemPrompt();
    }
    return this.systemPrompt;
  }

  async generateResponse(conversationHistory: Array<{ role: string; content: string }>): Promise<string> {
    const client = this.getClient();

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: this.getSystemPrompt() },
      ...conversationHistory.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ];

    const response = await client.chat.completions.create({
      model: this.config.openaiModel,
      messages,
    });

    return response.choices[0].message.content ?? '';
  }
}
