import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';

import { AiService } from '../ai/ai.service';
import { DatabaseService } from '../database/database.service';
import { MessageRequestDto } from './dto/message-request.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { SessionDetailResponseDto } from './dto/session-detail-response.dto';
import { SessionResponseDto } from './dto/session-response.dto';

@Injectable()
export class SessionsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly ai: AiService,
  ) {}

  startSession(): SessionResponseDto {
    const sessionId = this.db.createSession();
    return { session_id: sessionId, message: 'Mentoring session started successfully' };
  }

  async sendMessage(sessionId: number, dto: MessageRequestDto): Promise<MessageResponseDto> {
    const session = this.db.getSession(sessionId);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    if (!session.is_active) {
      throw new BadRequestException('Session has ended');
    }

    this.db.addMessage(sessionId, 'user', dto.message);

    const history = this.db.getSessionMessages(sessionId).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    let assistantMessage: string;
    try {
      assistantMessage = await this.ai.generateResponse(history);
    } catch (e) {
      throw new InternalServerErrorException(`AI service error: ${(e as Error).message}`);
    }

    this.db.addMessage(sessionId, 'assistant', assistantMessage);

    return {
      session_id: sessionId,
      user_message: dto.message,
      assistant_message: assistantMessage,
    };
  }

  endSession(sessionId: number): SessionResponseDto {
    const success = this.db.endSession(sessionId);

    if (!success) {
      const session = this.db.getSession(sessionId);
      if (!session) {
        throw new NotFoundException('Session not found');
      }
      throw new BadRequestException('Session already ended');
    }

    return { session_id: sessionId, message: 'Mentoring session ended successfully' };
  }

  listSessions(): SessionDetailResponseDto[] {
    const sessions = this.db.getAllSessions();
    return sessions.map((s) => ({
      id: s.id,
      created_at: s.created_at,
      ended_at: s.ended_at,
      is_active: Boolean(s.is_active),
      messages: this.db.getSessionMessages(s.id).map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }));
  }

  getSession(sessionId: number): SessionDetailResponseDto {
    const session = this.db.getSession(sessionId);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return {
      id: session.id,
      created_at: session.created_at,
      ended_at: session.ended_at,
      is_active: Boolean(session.is_active),
      messages: this.db.getSessionMessages(sessionId).map((m) => ({
        role: m.role,
        content: m.content,
      })),
    };
  }
}
