// conversation-service/conversation.consumer.ts
import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';
@Controller()
export class ConversationConsumer {
  constructor(
    // فرض بر این است که از TypeORM استفاده می‌کنید
    @InjectRepository(Message)
    private messageRepo: Repository<Message>,
  ) {}

  @EventPattern('conversation.save_message')
  async handleSaveMessage(@Payload() data: any) {
    console.log(`Saving conversation ${data.conversationId} to PostgreSQL...`);
    const conversation = await this.messageRepo.manager.findOne('Conversation', {
      where: { id: data.conversationId },
    });

    if (!conversation) {
      console.error(`Conversation with ID ${data.conversationId} not found!`);
      return;
    }
    const userMessage = this.messageRepo.create({
      conversation,
      role: 'user',
      content: data.prompt,
    });
    const aiMessage = this.messageRepo.create({
      conversation,
      role: 'assistant',
      content: data.response,
    });
    await this.messageRepo.save([userMessage, aiMessage]);
    
    console.log('Messages successfully saved to database.');
  }
}