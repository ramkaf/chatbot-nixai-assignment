"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatConsumer = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const llm_faker_1 = require("../utils/llm-faker");
let ChatConsumer = class ChatConsumer {
    grpcClient;
    rabbitClient;
    streamService;
    constructor(grpcClient, rabbitClient) {
        this.grpcClient = grpcClient;
        this.rabbitClient = rabbitClient;
    }
    async generate(data) {
        if (!this.streamService) {
            this.streamService =
                this.grpcClient.getService('StreamService');
        }
        const chunkSubject = new rxjs_1.Subject();
        this.streamService.StreamChunks(chunkSubject.asObservable()).subscribe();
        const stream = (0, llm_faker_1.generateFakeLLMStream)(data.prompt);
        let fullGeneratedText = '';
        for await (const content of stream) {
            fullGeneratedText += content;
            chunkSubject.next({
                jobId: data.jobId,
                content: content,
                done: false,
            });
        }
        chunkSubject.next({ jobId: data.jobId, content: '', done: true });
        chunkSubject.complete();
        this.rabbitClient.emit('conversation.save_message', {
            conversationId: data.conversationId,
            prompt: data.prompt,
            response: fullGeneratedText,
        });
    }
};
exports.ChatConsumer = ChatConsumer;
__decorate([
    (0, microservices_1.EventPattern)('ai.generate'),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatConsumer.prototype, "generate", null);
exports.ChatConsumer = ChatConsumer = __decorate([
    (0, common_1.Controller)(),
    __param(0, (0, common_1.Inject)('GATEWAY_GRPC_CLIENT')),
    __param(1, (0, common_1.Inject)('RABBIT_CLIENT')),
    __metadata("design:paramtypes", [Object, Function])
], ChatConsumer);
//# sourceMappingURL=chat.consumer.js.map