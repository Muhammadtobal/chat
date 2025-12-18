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
import { Column } from "typeorm";

@InputType()
export class CreateUserInput {

  @IsNotEmpty()
  @IsString()
  @Field()
  name: string;

  @IsNotEmpty()
  @IsString()
  @Field()
  username: string;

  @IsNotEmpty()
  @IsString()
  @Field()
  password: string;

  @IsOptional()
  @IsString()
  @Field({ nullable: true })
  refresh_token: string;


  @IsOptional()
  @IsBoolean()
  @Field({ nullable: true })
  active?: boolean;


  @IsOptional()
  @IsString()
  @Field({ nullable: true })
  socket_id: string;




}