import { Module } from '@nestjs/common';

import { ClientsModule, Transport } from '@nestjs/microservices';

import { conversationGrpcClient } from './grpc/grpc.options';
import { ConversationModule } from './conversation/conversation.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    ChatModule,
    ConversationModule,
    ClientsModule.register([conversationGrpcClient]),
  ],
  exports: [ClientsModule],
})
export class AppModule {}
