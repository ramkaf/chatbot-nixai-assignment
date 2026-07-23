import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ConversationClientService } from './conversation-client.service';

@Controller('conversations')
export class ConversationController {
  constructor(
    private readonly conversationService: ConversationClientService,
  ) {}

  @Post()
  createConversation() {
    return this.conversationService.createConversation();
  }

  @Get()
  getConversations() {
    return this.conversationService.getConversations();
  }

  @Get(':conversationId/messages')
  getMessages(@Param('conversationId') conversationId: string) {
    return this.conversationService.getMessages({
      conversationId,
    });
  }
  @Delete(':conversationId')
    deleteMessages(@Param() conversationId: string) {
      return this.conversationService.deleteConversation({
        conversationId,
      });
    }

}
