import { Injectable, OnModuleInit, Inject } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';

@Injectable()
export class ConversationClientService implements OnModuleInit {
  private conversationGrpc: any;

  constructor(
    @Inject('CONVERSATION_SERVICE')
    private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.conversationGrpc = this.client.getService('ConversationService');
  }

  createConversation() {
    return this.conversationGrpc.CreateConversation({});
  }

  getConversations() {
    return this.conversationGrpc.GetConversations({});
  }

  getMessages(data: any) {
    return this.conversationGrpc.GetMessages(data);
  }

  deleteConversation(data: any) {
    return this.conversationGrpc.DeleteConversation(data);
  }
}
