import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

@ApiTags('customers')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly rabbitmq: RabbitMQService) {}

  @Get()
  @ApiOperation({ summary: 'Get all customers' })
  getAllCustomers() {
    return this.rabbitmq.send('get_all_customers', {});
  }
}
