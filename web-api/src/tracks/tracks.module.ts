import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TracksController } from './tracks.controller';

@Module({
  imports: [AuthModule],
  controllers: [TracksController],
})
export class TracksModule {}
