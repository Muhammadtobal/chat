import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { paginate } from "nestjs-typeorm-paginate";
import {
  FindOptionsRelations,
  FindOptionsSelect,
  FindOptionsWhere,
  Repository,
} from "typeorm";

import { CreateChatInput } from "./dto/create-chat.input";
import { UpdateChatInput } from "./dto/update-chat.input";
import { Chat } from "./entities/chat.entity";
import { FindAllChatInput } from "./dto/find-all-chat.input";


import {
  generateQueryConditions,
  generateQuerySorts,
  metaTransformer,
} from "src/shared/helpers";
import { PaginationMetadata } from "src/shared/types/pagination-metadata";

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,
  ) {}
  public create(createChatInput: CreateChatInput) {
    const chat = this.chatRepository.create(createChatInput);
    return this.chatRepository.save(chat);
  }

  public findAll(filter: FindAllChatInput) {
    const query = this.chatRepository
      .createQueryBuilder("chat")
      .where("true");
    generateQuerySorts<Chat>(query, filter, Chat, "chat");
    generateQueryConditions<Chat>(query, filter, "chat");

    return paginate<Chat, PaginationMetadata>(query, {
      limit: filter.pagination.limit,
      page: filter.pagination.page,
      metaTransformer,
    });
  }

  public findOne(
    chatOptions: FindOptionsWhere<Chat>,
    options?: {
      selected?: FindOptionsSelect<Chat>;
      relations?: FindOptionsRelations<Chat>;
    },
  ) {
    return this.chatRepository.findOne({
      select: options?.selected,
      relations: options?.relations,
      where: chatOptions,
    });
  }

  public async update(updateChatInput: UpdateChatInput) {
    await this.chatRepository.update({ id: updateChatInput.id }, updateChatInput);
    return this.findOne({ id: updateChatInput.id });
  }

  public remove(id: string) {
    this.chatRepository.delete(id);
  }
}