import { Controller } from '@nestjs/common';
import { GrpcStreamMethod } from '@nestjs/microservices';
import { Observable, Subject } from 'rxjs';
import { ChatService } from '../providers/chat.service';

@Controller()
export class GrpcStreamController {
  constructor(private readonly chatService: ChatService) {}

  @GrpcStreamMethod('StreamService', 'StreamChunks')
  streamChunks(data$: Observable<any>): Observable<any> {
    const response$ = new Subject<any>();

    data$.subscribe({
      next: (chunk) => {
                this.chatService.handleChunk(chunk);
      },
      complete: () => {    
        response$.next({ success: true });
        response$.complete();
      },
      error: (err) => {
        console.error('Error in gRPC Stream:', err);
        response$.error(err);
      },
    });

    return response$.asObservable();
  }
}
