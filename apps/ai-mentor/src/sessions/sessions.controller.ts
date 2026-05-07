import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';

import { MessageRequestDto } from './dto/message-request.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { SessionDetailResponseDto } from './dto/session-detail-response.dto';
import { SessionResponseDto } from './dto/session-response.dto';
import { SessionsService } from './sessions.service';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}

  @Post()
  startSession(): SessionResponseDto {
    return this.sessions.startSession();
  }

  @Post(':id/messages')
  async sendMessage(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: MessageRequestDto,
  ): Promise<MessageResponseDto> {
    return this.sessions.sendMessage(id, dto);
  }

  @Post(':id/end')
  endSession(@Param('id', ParseIntPipe) id: number): SessionResponseDto {
    return this.sessions.endSession(id);
  }

  @Get()
  listSessions(): SessionDetailResponseDto[] {
    return this.sessions.listSessions();
  }

  @Get(':id')
  getSession(@Param('id', ParseIntPipe) id: number): SessionDetailResponseDto {
    return this.sessions.getSession(id);
  }
}
