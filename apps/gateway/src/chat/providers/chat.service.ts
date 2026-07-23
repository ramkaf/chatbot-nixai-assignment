import { Injectable, Inject } from '@nestjs/common';

import { ClientProxy } from '@nestjs/microservices';

import { Subject } from 'rxjs';

@Injectable()
export class ChatService {
  private streams = new Map<string, Subject<string>>();

  constructor(
    @Inject('AI_QUEUE')
    private rabbit: ClientProxy,
  ) {}

  createStream(jobId: string) {
    const subject = new Subject<string>();

    this.streams.set(jobId, subject);

    return subject;
  }

  sendJob(data: any) {
    return this.rabbit.emit('ai.generate', data);
  }

  handleChunk(data: any) {
    const stream = this.streams.get(data.jobId);
    if (!stream) {
            return;
    }
    stream.next(data.content);

    if (data.done) {
      stream.complete();
      this.streams.delete(data.jobId); // پاک کردن از مموری برای جلوگیری از نشت حافظه
    }
  }
}
