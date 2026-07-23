import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { Transport } from '@nestjs/microservices/enums/transport.enum';
import { MicroserviceOptions } from '@nestjs/microservices';
import { join } from 'path';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'stream',
protoPath: join(
  process.cwd(),
  'proto/stream.proto' // یا مسیر صحیح بسته به ساختار شما
),
      url: '0.0.0.0:5000', // پورتی که Gateway روی آن منتظر استریم‌های gRPC است
    },
  });
  app.enableCors();
  await app.startAllMicroservices();
  await app.listen(3000);

  console.log('Gateway Started :3000');
}

bootstrap();
