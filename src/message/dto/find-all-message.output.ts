import { Field, ObjectType } from "@nestjs/graphql";

import { PaginationMetadata } from "src/shared/types/pagination-metadata";
import {Message} from "../entities/message.entity";

@ObjectType()
export class MessagePaginationResultOutput {
  @Field(() => [Message])
  items: Message[];

  @Field(() => PaginationMetadata)
  meta: PaginationMetadata;
}