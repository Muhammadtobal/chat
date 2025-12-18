import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import { ChatService } from "./chat.service";
import { Chat } from "./entities/chat.entity";
import { CreateChatInput } from "./dto/create-chat.input";
import { UpdateChatInput } from "./dto/update-chat.input";
import { ChatPaginationResultOutput } from "./dto/find-all-chat.output";
import { FindAllChatInput } from "./dto/find-all-chat.input";
import { DoneResponseOutput } from "src/shared/types/done-output";

@Resolver(() => Chat)
export class ChatResolver {
  constructor(private readonly chatService: ChatService) { }

  @Mutation(() => Chat)
  public createChat(
    @Args("createChatInput") createChatInput: CreateChatInput,
  ) {
    return this.chatService.create(createChatInput);
  }

  @Query(() => ChatPaginationResultOutput, { name: "chats" })
  public findAll(@Args("filter") filter: FindAllChatInput) {
    return this.chatService.findAll(filter);
  }

  @Query(() => Chat, { name: "chat" })
  public findOne(@Args("id") id: string) {
    return this.chatService.findOne({ id });
  }

  @Mutation(() => Chat)
  public updateChat(
    @Args("updateChatInput") updateChatInput: UpdateChatInput,
  ) {
    return this.chatService.update(updateChatInput);
  }

  @Mutation(() => DoneResponseOutput)
  public removeChat(@Args("id") id: string) {
    this.chatService.remove(id);
    return { done: true };
  }
}