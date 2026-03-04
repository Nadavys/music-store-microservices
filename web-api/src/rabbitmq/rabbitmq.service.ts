import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  RequestTimeoutException,
} from '@nestjs/common';
import * as amqp from 'amqplib';
import { v4 as uuidv4 } from 'uuid';
import { CorrelationIdService } from '../common/correlation-id.service';
import { CORRELATION_ID_HEADER } from '../common/correlation-id.middleware';

const WORKERS_QUEUE = 'workers';
const TIMEOUT_MS = 30_000;

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);

  constructor(private readonly correlationId: CorrelationIdService) {}
  private connection: amqp.ChannelModel;
  private channel: amqp.Channel;
  private replyQueue: string;
  private pending = new Map<string, (result: any) => void>();

  async onModuleInit() {
    this.connection = await amqp.connect(
      process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672/',
    );
    this.channel = await this.connection.createChannel();

    await this.channel.assertQueue(WORKERS_QUEUE, { durable: true });

    const { queue } = await this.channel.assertQueue('', { exclusive: true });
    this.replyQueue = queue;

    this.channel.consume(
      this.replyQueue,
      (msg) => {
        if (!msg) return;
        const resolve = this.pending.get(msg.properties.correlationId);
        if (resolve) {
          resolve(JSON.parse(msg.content.toString()));
          this.pending.delete(msg.properties.correlationId);
        }
      },
      { noAck: true },
    );
  }

  send(action: string, payload: unknown): Promise<any> {
    const correlationId = uuidv4();
    this.logger.log({ action, payload, correlationId }, 'Publishing to queue');

    const timeout = new Promise((_, reject) =>
      setTimeout(() => {
        this.pending.delete(correlationId);
        this.logger.warn({ action, correlationId }, 'Worker timed out');
        reject(new RequestTimeoutException('Worker did not respond'));
      }, TIMEOUT_MS),
    );

    const response = new Promise((resolve) => {
      this.pending.set(correlationId, (result) => {
        this.logger.log({ action, correlationId }, 'Received worker response');
        resolve(result);
      });
      this.channel.sendToQueue(
        WORKERS_QUEUE,
        Buffer.from(JSON.stringify({ action, payload })),
        {
          correlationId,
          replyTo: this.replyQueue,
          headers: { [CORRELATION_ID_HEADER]: this.correlationId.get() },
        },
      );
    });

    return Promise.race([response, timeout]);
  }

  checkHealth(): { rabbitmq: { status: 'up' | 'down' } } {
    const up = this.channel && this.connection;
    return { rabbitmq: { status: up ? 'up' : 'down' } };
  }

  async onModuleDestroy() {
    await this.channel.close();
    await this.connection.close();
  }
}
