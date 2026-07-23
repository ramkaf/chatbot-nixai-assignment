"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const chat_consumer_1 = require("./chat/chat.consumer");
const microservices_1 = require("@nestjs/microservices");
const grpc_module_1 = require("./grpc/grpc.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            grpc_module_1.GrpcModule,
            microservices_1.ClientsModule.register([
                {
                    name: 'GATEWAY_QUEUE',
                    transport: microservices_1.Transport.RMQ,
                    options: {
                        urls: ['amqp://rabbit:rabbit@rabbitmq:5672'],
                        queue: 'gateway_jobs',
                        queueOptions: {
                            durable: true,
                        },
                    },
                },
                {
                    name: 'RABBIT_CLIENT',
                    transport: microservices_1.Transport.RMQ,
                    options: {
                        urls: ['amqp://rabbit:rabbit@rabbitmq:5672'],
                        queue: 'conversation_queue',
                        queueOptions: {
                            durable: true,
                        },
                    },
                },
            ]),
        ],
        controllers: [chat_consumer_1.ChatConsumer],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map