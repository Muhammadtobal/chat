import { Field, ObjectType } from "@nestjs/graphql";

import { PaginationMetadata } from "src/shared/types/pagination-metadata";
import {Chat} from "../entities/chat.entity";

@ObjectType()
export class ChatPaginationResultOutput {
  @Field(() => [Chat])
  items: Chat[];

  @Field(() => PaginationMetadata)
  meta: PaginationMetadata;
}