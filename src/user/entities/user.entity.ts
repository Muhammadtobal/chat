import { Message } from "src/message/entities/message.entity";
import { Chat } from "src/chat/entities/chat.entity";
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



@ObjectType()
@Entity()
export class User {
  @PrimaryGeneratedColumn({ type: "bigint" })
  @Field()
  id: string;

  @Column({ type: "varchar", length: 255 })
  @Field()
  name: string;

  @Column("varchar", { length: 255 })
  @Field()
  username: string;

  @Column("varchar", { length: 255 })
  password: string;

  @Column("boolean", { default: true })
  @Field()
  active: boolean;

  @Column("varchar", { length: 255, nullable: true })
  refresh_token?: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  @Field({ nullable: true })
  socket_id: string;
  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  @Field()
  created_at: Date;





  @OneToMany(() => Chat, (chat) => chat.user)
  chats: Chat[];


  @OneToMany(() => Message, (message) => message.user)
  messages: Message[];
}