import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { grpcClientOptions } from './grpc/grpc.options';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
  app.connectMicroservice(grpcClientOptions);
  app.connectMicroservice({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://rabbit:rabbit@rabbitmq:5672'],
      queue: 'conversation_queue', // باید با نام صف در AI Service یکی باشد
      queueOptions: {
        durable: true,
      },
    },
  });
  // const app = await NestFactory.createMicroservice(
  //   AppModule,
  //   grpcClientOptions,
  // );
app.startAllMicroservices();
  // await app.listen();

  console.log('conversations Service Started');
}

bootstrap();
