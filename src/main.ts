import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RedisIoAdapter } from './shared/adapters/rides-io.adapter';
import { AuthService } from './auth/auth.service';
import { UserService } from './user/user.service';
import { ChatGateway } from './shared/socket_event/socket_event.gateway';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ["log", "error", "warn", "debug", "verbose"],
  });
  const authService = app.get(AuthService);
  const userService = app.get(UserService);

  const redisIoAdapter = new RedisIoAdapter(app, authService, userService);
  await redisIoAdapter.connectToRedis();

  app.useWebSocketAdapter(redisIoAdapter);


  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });
  await app.listen(process.env.PORT || 7000);
  console.log("server running on ", process.env.PORT)
}
bootstrap();
