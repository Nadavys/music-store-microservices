import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

@ApiTags('tracks')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('tracks')
export class TracksController {
  constructor(private readonly rabbitmq: RabbitMQService) {}

  @Get()
  @ApiOperation({ summary: 'Get all tracks' })
  @ApiQuery({ name: 'search', required: false, description: 'Filter by track name, artist, or album' })
  getTracks(@Query('search') search?: string) {
    return this.rabbitmq.send('get_tracks', { search });
  }
}
