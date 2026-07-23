import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { chatController } from './controllers/chat.controller';
import { ChatService } from './providers/chat.service';
import { GrpcStreamController } from './controllers/grpc-stream.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'AI_QUEUE',

        transport: Transport.RMQ,

        options: {
          urls: ['amqp://rabbit:rabbit@rabbitmq:5672'],

          queue: 'ai_jobs',

          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  controllers: [chatController, GrpcStreamController],
  providers: [ChatService],
})
export class ChatModule {}
