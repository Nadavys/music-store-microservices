import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { Pool } from 'pg';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  private readonly pool = new Pool({ connectionString: process.env.DATABASE_URL });

  constructor(
    private readonly health: HealthCheckService,
    private readonly rabbitmq: RabbitMQService,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Check service health' })
  check() {
    return this.health.check([
      () => this.checkDatabase(),
      () => this.rabbitmq.checkHealth(),
    ]);
  }

  private async checkDatabase(): Promise<HealthIndicatorResult> {
    const client = await this.pool.connect();
    try {
      await client.query('SELECT 1');
      return { database: { status: 'up' } };
    } finally {
      client.release();
    }
  }
}
