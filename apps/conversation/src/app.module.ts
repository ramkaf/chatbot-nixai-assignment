import { TypeOrmModule } from '@nestjs/typeorm';
import { Conversation } from './conversation/entities/conversation.entity';
import { Message } from './conversation/entities/message.entity';
import { ConversationGrpcController } from './conversation/conversation.controller';
import { ConversationService } from './conversation/conversation.service';
import { Module } from '@nestjs/common';
import { ConversationConsumer } from './conversation/conversation.consumer';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',

      host: 'postgres',

      port: 5432,

      username: 'postgres',

      password: 'postgres',

      database: 'chat',

      entities: [Conversation, Message],

      synchronize: true,
    }),

    TypeOrmModule.forFeature([Conversation, Message]),
  ],

  controllers: [ConversationGrpcController,ConversationConsumer],

  providers: [ConversationService],
})
export class AppModule {}
