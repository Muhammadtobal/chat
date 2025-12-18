import { Resolver, Mutation, Args, Int, Context } from "@nestjs/graphql";
import { HttpException, HttpStatus } from "@nestjs/common";
import * as jwt from "jsonwebtoken";
import { ErrorMessages } from "src/shared/error-messages.object";
import { GqlContext } from "src/shared/types/context";
import { RefreshTokenOutput } from "./dto/refresh-token.output";

import { isNumber } from "class-validator";
import { RefreshTokenInput } from "./dto/refresh-token.input";

import { LoginInput } from "./dto/login.input";
import { AuthService } from "./auth.service";
import { UserService } from "src/user/user.service";
import { LoginUserOutput } from "./dto/login-user.output";
import { UserJWTPayload } from "src/shared/types/jwt-payload";

@Resolver()
export class AuthResolver {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) { }

  @Mutation(() => LoginUserOutput)
  public async loginUser(
    @Args("loginInput") loginInput: LoginInput,
  ) {
    const user = await this.userService.findOne(
      { username: loginInput.username, active: true },

    );

    if (!user)
      throw new HttpException(ErrorMessages.NOT_FOUND_EMPLOYEE, HttpStatus.NOT_FOUND);

    const accessToken = await this.authService.generateJwtToken(
      { userId: user.id },
      process.env.USER_JWT_KEY as string,
    );

    return {
      user: user,
      access_token: accessToken,
      refresh_token: user.refresh_token,
      expires_in: 15 * 60,
    };
  }

  @Mutation(() => RefreshTokenOutput)
  public async refreshTokenUser(
    @Args("refreshTokenInput") refreshTokenInput: RefreshTokenInput,
    @Context() context: GqlContext,
  ) {
    if (!context.req.headers.authorization)
      throw new HttpException(ErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED);

    const jwtData = jwt.decode(context.req.headers.authorization.split(" ")[1]);
    if (!jwtData)
      throw new HttpException(ErrorMessages.UNAUTHORIZED, HttpStatus.UNAUTHORIZED);

    const user = await this.userService.findOne({
      id: (jwtData as unknown as UserJWTPayload).userId,
      refresh_token: refreshTokenInput.refresh_token,
    });

    if (!user)
      throw new HttpException(ErrorMessages.NOT_FOUND_EMPLOYEE, HttpStatus.NOT_FOUND);

    const accessToken = await this.authService.generateJwtToken(
      { empId: user.id },
      process.env.USER_JWT_KEY as string,
    );

    return { access_token: accessToken, expires_in: 15 * 60 };
  }
}
