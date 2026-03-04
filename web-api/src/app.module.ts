import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CommonModule } from './common/common.module';
import { CorrelationIdMiddleware } from './common/correlation-id.middleware';
import { CustomersModule } from './customers/customers.module';
import { HealthModule } from './health/health.module';
import { InvoicesModule } from './invoices/invoices.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { TracksModule } from './tracks/tracks.module';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        customProps: (req: any) => ({ correlationId: req.correlationId }),
        transport: {
          targets: [
            ...(process.env.NODE_ENV !== 'production'
              ? [{ target: 'pino-pretty', level: 'debug', options: {} }]
              : []),
            {
              target: 'pino-loki',
              level: 'info',
              options: {
                host: process.env.LOKI_URL ?? 'http://localhost:3100',
                labels: { service: 'web-api' },
                batching: true,
                interval: 5,
              },
            },
          ],
        },
      },
    }),
    CommonModule,
    AuthModule,
    CustomersModule,
    HealthModule,
    RabbitMQModule,
    TracksModule,
    InvoicesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
