import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.connectMicroservice({
    transport: Transport.RMQ,

    options: {
      urls: ['amqp://rabbit:rabbit@rabbitmq:5672'],

      queue: 'ai_jobs',

      queueOptions: {
        durable: true,
      },
    },
  });
  await app.startAllMicroservices();

  // console.log('AI Service Started');
}

bootstrap();
