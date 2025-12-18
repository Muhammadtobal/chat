import { registerEnumType } from "@nestjs/graphql";

export enum ReviewType {
  COMPLAINT = "complaint",
  SUGGESTION = "suggestion",
}
registerEnumType(ReviewType, {
  name: "ReviewType",
  description: "ReviewType  (complaint or suggestion)",
});
