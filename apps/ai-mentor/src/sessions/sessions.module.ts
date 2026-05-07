import { Module } from '@nestjs/common';

import { AiModule } from '../ai/ai.module';
import { DatabaseModule } from '../database/database.module';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';

@Module({
  imports: [DatabaseModule, AiModule],
  controllers: [SessionsController],
  providers: [SessionsService],
})
export class SessionsModule {}
