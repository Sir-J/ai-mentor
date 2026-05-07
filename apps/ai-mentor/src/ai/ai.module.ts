import { Module } from '@nestjs/common';

import { ConfigService } from '../config/config.service';
import { AiService } from './ai.service';

@Module({
  providers: [ConfigService, AiService],
  exports: [AiService],
})
export class AiModule {}
