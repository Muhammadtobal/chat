import { forwardRef, Module } from "@nestjs/common";
import { ChatModule } from "src/chat/chat.module";
import { MessageModule } from "src/message/message.module";
import { UserModule } from "src/user/user.module";
import { ChatGateway } from "./socket_event.gateway";
import { AuthModule } from "src/auth/auth.module";
import { JwtModule } from "@nestjs/jwt";

@Module({
    imports: [

        UserModule,
        AuthModule,
        forwardRef(() => ChatModule),
        MessageModule,
        JwtModule
    ],
    providers: [ChatGateway],

})
export class SocketEventModule { }