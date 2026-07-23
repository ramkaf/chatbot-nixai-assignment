import { Module } from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { ConversationGrpcController } from './conversation.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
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
      }])
  ],
  controllers: [ConversationGrpcController],
  providers: [ConversationService],
})
export class ConversationModule {}
