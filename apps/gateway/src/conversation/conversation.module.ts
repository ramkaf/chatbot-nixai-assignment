import { Module } from '@nestjs/common';
import { ConversationController } from './conversation.controller';
import { ConversationClientService } from './conversation-client.service';
import { conversationGrpcClient } from 'src/grpc/grpc.options';
import { ClientsModule } from '@nestjs/microservices';

@Module({
  imports: [ClientsModule.register([conversationGrpcClient])],
  controllers: [ConversationController],
  providers: [ConversationClientService],
})
export class ConversationModule {}
