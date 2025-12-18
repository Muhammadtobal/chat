import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import { UserService } from "./user.service";
import { User } from "./entities/user.entity";
import { CreateUserInput } from "./dto/create-user.input";
import { UpdateUserInput } from "./dto/update-user.input";
import { UserPaginationResultOutput } from "./dto/find-all-user.output";
import { FindAllUserInput } from "./dto/find-all-user.input";
import { DoneResponseOutput } from "src/shared/types/done-output";

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Mutation(() => User)
  public createUser(
    @Args("createUserInput") createUserInput: CreateUserInput,
  ) {
    return this.userService.create(createUserInput);
  }

  @Query(() => UserPaginationResultOutput, { name: "users" })
  public findAll(@Args("filter") filter: FindAllUserInput) {
    return this.userService.findAll(filter);
  }

  @Query(() => User, { name: "user" })
  public findOne(@Args("id") id: string) {
    return this.userService.findOne({ id });
  }

  @Mutation(() => User)
  public updateUser(
    @Args("updateUserInput") updateUserInput: UpdateUserInput,
  ) {
    return this.userService.update(updateUserInput);
  }

  @Mutation(() => DoneResponseOutput)
  public removeUser(@Args("id") id: string) {
    this.userService.remove(id);
    return { done: true };
  }
}