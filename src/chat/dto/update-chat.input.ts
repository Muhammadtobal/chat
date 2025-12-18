import { InputType, Field, PartialType } from "@nestjs/graphql";
import { IsNotEmpty, IsNumberString } from "class-validator";
import { CreateChatInput } from "./create-chat.input";

@InputType()
export class UpdateChatInput extends PartialType(CreateChatInput) {
  @IsNotEmpty()
  @IsNumberString()
  @Field()
  id: string;
}