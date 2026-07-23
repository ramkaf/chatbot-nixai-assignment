import { Controller, Post, Body, Res } from '@nestjs/common';

import type { Response } from 'express';

import { randomUUID } from 'crypto';

import { ChatService } from './../providers/chat.service';

@Controller('chat')
export class chatController {
  constructor(private service: ChatService) {}

  @Post()
  chat(@Body() body: any, @Res() res: Response) {
    const jobId = randomUUID();

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
    const stream = this.service.createStream(jobId);

    stream.subscribe({
      next(chunk) {
        res.write(chunk); // ارسال مستقیم تکه متن
      },
      complete() {
        res.end();
      },
    });

    this.service.sendJob({
      jobId,
      conversationId: body.conversationId,
      prompt: body.prompt,
    });
  }
}
