import { Message } from "src/message/entities/message.entity";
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

import { User } from "src/user/entities/user.entity";

@ObjectType()
@Entity()
export class Chat {
  @PrimaryGeneratedColumn({ type: "bigint" })
  @Field()
  id: string;

  


  @Column("bigint")
  @Field()
  user_id: string;

  @ManyToOne(() => User, (user) => user.chats)
  @JoinColumn({ name: "user_id" })
  @Field(() => User, { nullable: true })
  user?: User;


  @OneToMany(() => Message, (message) => message.chat)
  messages: Message[];
}