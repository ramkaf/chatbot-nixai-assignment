import { Transport } from '@nestjs/microservices';
import { join } from 'path';

export const grpcClientOptions = {

  transport: Transport.GRPC,

  options: {

    package: 'conversation',
protoPath: join(process.cwd(), 'proto/conversation.proto'),
    url: 'conversation-service:50052',

  },

};