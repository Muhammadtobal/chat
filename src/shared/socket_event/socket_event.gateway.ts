


import {
    ConnectedSocket,
    MessageBody,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer,
    OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UserService } from 'src/user/user.service';
import { MessageService } from 'src/message/message.service';
import { JwtService } from '@nestjs/jwt';
import { createClient, RedisClientType } from 'redis';
import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';

@WebSocketGateway({
    namespace: '/chat',
    cors: {
        origin: '*',
        credentials: true
    },
    transports: ['websocket'],
})
export class ChatGateway implements OnModuleDestroy, OnModuleInit {
    private pubClient: RedisClientType;
    private subClient: RedisClientType;

    constructor(
        private readonly userService: UserService,
        private readonly messageService: MessageService,
        private readonly jwtService: JwtService,
    ) { }

    @WebSocketServer()
    server: Server;

    async onModuleInit() {
        this.pubClient = createClient({
            url: `redis://${process.env.REDIS_DOMAIN_NAME}:${process.env.REDIS_PORT_NUMBER}`,
        });
        this.subClient = this.pubClient.duplicate();

        await Promise.all([this.pubClient.connect(), this.subClient.connect()]);

        console.log("Redis Pub/Sub connected");

        this.subClient.subscribe("disconnect-user", async (socketId: string) => {
            console.log(`Received disconnect request for socket: ${socketId}`);

            const socket = this.server.sockets.sockets.get(socketId);
            if (socket) {
                socket.disconnect();
                console.log(`Socket ${socketId} disconnected`);
            }
        });


    }
    async onModuleDestroy() {
        if (this.pubClient && this.subClient) {
            await Promise.all([this.pubClient.quit(), this.subClient.quit()]);
            console.log('🔒 Redis Pub/Sub clients closed');
        }
    }


    async handleConnection(client: Socket) {
        const user = client.data.user;
        if (!user) return client.disconnect();

        console.log("✅ Connected:", user.id, client.id);

        await this.userService.update({
            id: user.id,
            socket_id: client.id,
        });

        client.join(`user:${user.id}`);
    }

    handleDisconnect(client: Socket) {
        const user = client.data.user;
        console.log(`🔌 Client disconnected: ${client.id}, User: ${user?.userId || user?.id || 'Unknown'}`);
    }

    @SubscribeMessage('message')
    async handleMessage(
        @MessageBody() data: { toUserId: string; chatId: string; content: string },
        @ConnectedSocket() client: Socket,
    ) {
        try {
            const fromUser = client.data.user;
            if (!fromUser) {
                console.error('❌ No user data when trying to send message');
                return;
            }

            console.log(`📨 Message from ${fromUser.id} to ${data.toUserId}: ${data.content}`);

            const message = await this.messageService.create({
                user_id: fromUser.id,
                content: data.content,
                chat_id: data.chatId,
            });

            console.log(`💾 Message saved with ID: ${message.id}`);

            if (this.server) {
                this.server.to(`user:${data.toUserId}`).emit('message', {
                    from: fromUser.id,
                    content: data.content,
                    messageId: message.id,
                    timestamp: new Date().toISOString(),
                });

                console.log(`✅ Message sent from ${fromUser.id} to ${data.toUserId}`);
            } else {
                console.error('❌ Server not available for sending message');
            }

            client.emit('message_sent', {
                messageId: message.id,
                toUserId: data.toUserId,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error('❌ Error sending message:', error);
            client.emit('error', {
                message: 'Failed to send message',
                error: error.message
            });
        }
    }


}