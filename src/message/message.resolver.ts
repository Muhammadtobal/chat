import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import { MessageService } from "./message.service";
import { Message } from "./entities/message.entity";
import { CreateMessageInput } from "./dto/create-message.input";
import { UpdateMessageInput } from "./dto/update-message.input";
import { MessagePaginationResultOutput } from "./dto/find-all-message.output";
import { FindAllMessageInput } from "./dto/find-all-message.input";
import { DoneResponseOutput } from "src/shared/types/done-output";

@Resolver(() => Message)
export class MessageResolver {
  constructor(private readonly messageService: MessageService) { }

  @Mutation(() => Message)
  public createMessage(
    @Args("createMessageInput") createMessageInput: CreateMessageInput,
  ) {
    return this.messageService.create(createMessageInput);
  }

  @Query(() => MessagePaginationResultOutput, { name: "messages" })
  public findAll(@Args("filter") filter: FindAllMessageInput) {
    return this.messageService.findAll(filter);
  }

  @Query(() => Message, { name: "message" })
  public findOne(@Args("id") id: string) {
    return this.messageService.findOne({ id });
  }

  @Mutation(() => Message)
  public updateMessage(
    @Args("updateMessageInput") updateMessageInput: UpdateMessageInput,
  ) {
    return this.messageService.update(updateMessageInput);
  }

  @Mutation(() => DoneResponseOutput)
  public removeMessage(@Args("id") id: string) {
    this.messageService.remove(id);
    return { done: true };
  }
}