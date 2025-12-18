import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { paginate } from "nestjs-typeorm-paginate";
import {
  FindOptionsRelations,
  FindOptionsSelect,
  FindOptionsWhere,
  Repository,
} from "typeorm";

import { CreateMessageInput } from "./dto/create-message.input";
import { UpdateMessageInput } from "./dto/update-message.input";
import { Message } from "./entities/message.entity";
import { FindAllMessageInput } from "./dto/find-all-message.input";


import {
  generateQueryConditions,
  generateQuerySorts,
  metaTransformer,
} from "src/shared/helpers";
import { PaginationMetadata } from "src/shared/types/pagination-metadata";

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
  ) {}
  public create(createMessageInput: CreateMessageInput) {
    const message = this.messageRepository.create(createMessageInput);
    return this.messageRepository.save(message);
  }

  public findAll(filter: FindAllMessageInput) {
    const query = this.messageRepository
      .createQueryBuilder("message")
      .where("true");
    generateQuerySorts<Message>(query, filter, Message, "message");
    generateQueryConditions<Message>(query, filter, "message");

    return paginate<Message, PaginationMetadata>(query, {
      limit: filter.pagination.limit,
      page: filter.pagination.page,
      metaTransformer,
    });
  }

  public findOne(
    messageOptions: FindOptionsWhere<Message>,
    options?: {
      selected?: FindOptionsSelect<Message>;
      relations?: FindOptionsRelations<Message>;
    },
  ) {
    return this.messageRepository.findOne({
      select: options?.selected,
      relations: options?.relations,
      where: messageOptions,
    });
  }

  public async update(updateMessageInput: UpdateMessageInput) {
    await this.messageRepository.update({ id: updateMessageInput.id }, updateMessageInput);
    return this.findOne({ id: updateMessageInput.id });
  }

  public remove(id: string) {
    this.messageRepository.delete(id);
  }
}