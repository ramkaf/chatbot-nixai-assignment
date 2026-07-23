import { Transport, ClientProviderOptions } from '@nestjs/microservices';
import { join } from 'path';

export const conversationGrpcClient: ClientProviderOptions = {
  name: 'CONVERSATION_SERVICE',

  transport: Transport.GRPC,

  options: {
    package: 'conversation',

protoPath: join(process.cwd(), 'proto/conversation.proto'),

    url: 'conversation-service:50052',
  },
};
