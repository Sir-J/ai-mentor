import { Module } from '@nestjs/common';

import { SessionsModule } from '../sessions/sessions.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [SessionsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
