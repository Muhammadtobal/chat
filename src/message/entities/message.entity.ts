import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  ManyToOne, 
  OneToMany, 
  JoinColumn 
} from "typeorm";

import { 
  ObjectType, 
  Field, 
  Int, 
  Float, 
  ID 
} from "@nestjs/graphql";

import { Chat } from "src/chat/entities/chat.entity";
import { User } from "src/user/entities/user.entity";

@ObjectType()
@Entity()
export class Message {
  @PrimaryGeneratedColumn({ type: "bigint" })
  @Field()
  id: string;

  @Column({ type: "text" })
  @Field()
  content: string;


  @Column("bigint")
  @Field()
  chat_id: string;

  @ManyToOne(() => Chat, (chat) => chat.messages)
  @JoinColumn({ name: "chat_id" })
  @Field(() => Chat, { nullable: true })
  chat?: Chat;

@Column("bigint")
  @Field()
  user_id: string;

  @ManyToOne(() => User, (user) => user.messages)
  @JoinColumn({ name: "user_id" })
  @Field(() => User, { nullable: true })
  user?: User;
}