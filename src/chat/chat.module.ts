import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Chat } from "./entities/chat.entity";
import { ChatService } from "./chat.service";
import { ChatResolver } from "./chat.resolver";

@Module({
  imports: [TypeOrmModule.forFeature([Chat])],
  exports: [ChatService],
  providers: [ChatService, ChatResolver],
})
export class ChatModule { }