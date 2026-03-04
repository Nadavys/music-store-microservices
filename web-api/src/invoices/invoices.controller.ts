import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

@ApiTags('invoices')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly rabbitmq: RabbitMQService) {}

  @Get()
  @ApiOperation({ summary: 'Get all invoices' })
  getAllInvoices() {
    return this.rabbitmq.send('get_all_invoices', {});
  }

  @Get('customer/:customer_id')
  @ApiOperation({ summary: 'Get invoices for a specific customer' })
  @ApiParam({ name: 'customer_id', type: Number })
  getInvoicesByCustomer(@Param('customer_id') customerId: string) {
    return this.rabbitmq.send('get_invoices_by_customer', { customer_id: parseInt(customerId) });
  }

  @Post()
  @ApiOperation({ summary: 'Generate a new invoice' })
  generateInvoice(@Body() body: { customer_id: number; track_ids: number[] }) {
    return this.rabbitmq.send('generate_invoice', body);
  }
}
