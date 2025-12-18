import { InputType, Int, Field, Float } from "@nestjs/graphql";
import {
  IsArray,
  IsBoolean,
  IsDecimal,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
} from "class-validator";

@InputType()
export class CreateMessageInput {

  @IsNotEmpty()
  @IsString()
  @Field( )
  content: string;


  @IsNotEmpty()
  @IsNumberString()
  @Field()
  chat_id: string;


  @IsNotEmpty()
  @IsNumberString()
  @Field()
  user_id: string;

}