import { Module } from '@nestjs/common';
import { ChatConsumer } from './chat/chat.consumer';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { GrpcModule } from './grpc/grpc.module';

@Module({
  imports: [
    GrpcModule,
    ClientsModule.register([
      {
        name: 'GATEWAY_QUEUE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://rabbit:rabbit@rabbitmq:5672'], // آدرس RabbitMQ
          queue: 'gateway_jobs', // نام صفی که Gateway به آن گوش می‌دهد
          queueOptions: {
            durable: true,
          },
        },
      },
      {
        name: 'RABBIT_CLIENT',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://rabbit:rabbit@rabbitmq:5672'],
          queue: 'conversation_queue', // صفی که Conversation Service به آن گوش می‌دهد
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],

  controllers: [ChatConsumer],
})
export class AppModule {}
