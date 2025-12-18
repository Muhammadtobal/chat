import { InputType, Field, PartialType } from "@nestjs/graphql";
import { IsNotEmpty, IsNumberString } from "class-validator";
import { CreateMessageInput } from "./create-message.input";

@InputType()
export class UpdateMessageInput extends PartialType(CreateMessageInput) {
  @IsNotEmpty()
  @IsNumberString()
  @Field()
  id: string;
}