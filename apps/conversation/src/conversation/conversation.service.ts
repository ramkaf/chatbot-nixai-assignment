import { InjectRepository } from '@nestjs/typeorm';
import { Message } from './entities/message.entity';
import { Injectable } from '@nestjs/common';
import { Conversation } from './entities/conversation.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ConversationService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepo: Repository<Conversation>,

    @InjectRepository(Message)
    private messageRepo: Repository<Message>,
  ) {}

  async createConversation(title: string) {
    const conversation = this.conversationRepo.create({
      title,
    });

    return this.conversationRepo.save(conversation);
  }

  async getConversations() {
    return this.conversationRepo.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }


  async getMessages(conversationId: string) {
    return this.messageRepo.find({
      where: {
        conversation: {
          id: conversationId,
        },
      },

      order: {
        createdAt: 'ASC',
      },
    });
  }

    async deleteConversation(conversationId: string) {
      await this.conversationRepo.delete(conversationId);
      this.messageRepo.find({
      where: {
        conversation: {
          id: conversationId,
        },
      },

      order: {
        createdAt: 'ASC',
      },
    }); 
  }
}
