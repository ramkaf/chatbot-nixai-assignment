import { Controller } from "@nestjs/common";
import { GrpcMethod } from "@nestjs/microservices";
import { ConversationService } from "./conversation.service";
import { randomInt } from "crypto";

@Controller()
export class ConversationGrpcController {
  constructor(private service: ConversationService) {}

  @GrpcMethod('ConversationService', 'CreateConversation')
  async create() {
    const conversationTitle  = 'New Conversation' + randomInt(1000, 9999);
    const result = await this.service.createConversation(
      conversationTitle
    );

    return {
      id: result.id,
      createdAt: result.createdAt.toISOString(),
    };
  }

  @GrpcMethod('ConversationService', 'GetConversations')
  async list() {
    const conversations = await this.service.getConversations();

    return {
      conversations: conversations.map((item) => ({
        id: item.id,
        title: item.title,
        createdAt: item.createdAt.toISOString(),
      })),
    };
  }

  @GrpcMethod('ConversationService', 'GetMessages')
  async messages(data: any) {
    const messages = await this.service.getMessages(data.conversationId);

    return {
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      })),
    };
  }

    @GrpcMethod('ConversationService', 'DeleteConversation')
  async deleteConversation(data: any) {
    await this.service.deleteConversation(data.conversationId);
  }
}
