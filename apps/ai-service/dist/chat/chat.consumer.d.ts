import type { ClientGrpc, ClientProxy } from '@nestjs/microservices';
export declare class ChatConsumer {
    private grpcClient;
    private rabbitClient;
    private streamService;
    constructor(grpcClient: ClientGrpc, rabbitClient: ClientProxy);
    generate(data: any): Promise<void>;
}
