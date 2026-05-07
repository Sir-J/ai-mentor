import { Module } from '@nestjs/common';

import { ConfigService } from '../config/config.service';
import { DatabaseService } from './database.service';

@Module({
  providers: [ConfigService, DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
