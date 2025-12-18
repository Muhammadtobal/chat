
import { IoAdapter } from "@nestjs/platform-socket.io";
import { ServerOptions, Socket } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import { createClient } from "redis";
import { AuthService } from "src/auth/auth.service";
import { UserService } from "src/user/user.service";
import { NestExpressApplication } from "@nestjs/platform-express";

export class RedisIoAdapter extends IoAdapter {
    private adapterConstructor: ReturnType<typeof createAdapter>;

    constructor(
        app: NestExpressApplication,
        private readonly authService: AuthService,
        private readonly userService: UserService,
    ) {
        super(app);
    }

    async connectToRedis() {
        const pub = createClient({ url: `redis://${process.env.REDIS_DOMAIN_NAME}:${process.env.REDIS_PORT_NUMBER}` });
        const sub = pub.duplicate();

        await Promise.all([pub.connect(), sub.connect()]);
        this.adapterConstructor = createAdapter(pub, sub);

        console.log("✅ Redis adapter ready");
    }

    createIOServer(port: number, options?: ServerOptions) {
        const server = super.createIOServer(port, {
            ...options,
            cors: { origin: "*", credentials: true },
        });

        const chatNamespace = server.of("/chat");

        // ⬅️ middleware على namespace
        chatNamespace.use(async (socket: Socket, next) => {
            try {
                console.log("🔐 WS auth attempt:", socket.id);

                const token =
                    socket.handshake.auth?.token

                if (!token) return next(new Error("No token"));

                const decoded = await this.authService.validateJwtToken(
                    token,
                    process.env.USER_JWT_KEY as string,
                );

                const user = await this.userService.findOne({ id: decoded.userId });
                if (!user) return next(new Error("User not found"));

                socket.data.user = user;
                console.log("✅ WS authenticated user:", user.id);

                next();
            } catch (e) {
                console.error("❌ WS auth failed:", e.message);
                next(new Error("Unauthorized"));
            }
        });

        server.adapter(this.adapterConstructor);
        return server;

    }
}
