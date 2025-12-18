import { Field, Int, ObjectType } from "@nestjs/graphql";
import { User } from "src/user/entities/user.entity";

@ObjectType()
export class LoginUserOutput {
  @Field(() => User)
  user: User;

  @Field()
  access_token: string;

  @Field()
  refresh_token: string;

  @Field(() => Int)
  expires_in: number;
}