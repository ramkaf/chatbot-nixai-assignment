import { Controller, Inject } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Subject, Observable } from 'rxjs';
import { generateFakeLLMStream } from '../utils/llm-faker';
import type { ClientGrpc, ClientProxy } from '@nestjs/microservices';
interface StreamService {
  StreamChunks(data$: Observable<any>): Observable<any>;
}

@Controller()
export class ChatConsumer {
  private streamService!: StreamService;

  constructor(
    @Inject('GATEWAY_GRPC_CLIENT') private grpcClient: ClientGrpc,
    // تزریق کلاینت ربیت‌ام‌کیو برای ارسال رویداد ذخیره‌سازی
    @Inject('RABBIT_CLIENT') private rabbitClient: ClientProxy,
  ) {}

  @EventPattern('ai.generate')
  async generate(@Payload() data: any) {
    if (!this.streamService) {
      this.streamService =
        this.grpcClient.getService<StreamService>('StreamService');
    }

    const chunkSubject = new Subject<any>();
    this.streamService.StreamChunks(chunkSubject.asObservable()).subscribe();

    const stream = generateFakeLLMStream(data.prompt);

    // متغیری برای نگهداری کل متن تولید شده
    let fullGeneratedText = '';

    for await (const content of stream) {
      fullGeneratedText += content; // چسباندن کلمات به یکدیگر

      chunkSubject.next({
        jobId: data.jobId,
        content: content,
        done: false,
      });
    }

    // پایان استریم
    chunkSubject.next({ jobId: data.jobId, content: '', done: true });
    chunkSubject.complete();
    this.rabbitClient.emit('conversation.save_message', {
      conversationId: data.conversationId,
      prompt: data.prompt, // پیام کاربر
      response: fullGeneratedText, // پاسخ کامل هوش مصنوعی
    });
  }
}
