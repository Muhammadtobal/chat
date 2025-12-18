import { JwtUserStrategy } from "./strategies/jwt-user.strategy";
import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthResolver } from "./auth.resolver";
import { JwtModule } from "@nestjs/jwt";
import { UserModule } from "src/user/user.module";


@Module({
  imports: [JwtModule.register({ signOptions: { expiresIn: "1h" } }), UserModule],
  exports: [AuthService],
  providers: [AuthService, AuthResolver, JwtUserStrategy],
})
export class AuthModule { }