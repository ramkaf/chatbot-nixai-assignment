import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { join } from "path";

@Module({
 imports:[
   ClientsModule.register([
     {
       name:'GATEWAY_GRPC_CLIENT',
       transport:Transport.GRPC,
       options:{
         package:'stream',
      protoPath: join(process.cwd(), 'proto/stream.proto'),
         url: 'gateway:5000',
       }
     }
   ])
 ],
 exports:[
   ClientsModule
 ]
})
export class GrpcModule {}