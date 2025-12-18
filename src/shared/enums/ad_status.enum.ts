import { registerEnumType } from "@nestjs/graphql";

export enum AdStatus {
  ACCEPTABLE = "acceptable",
  UNACCEPTABLE = "unacceptable",
  UNDER_REVIEW = "underReview",
  ARCHIVED = "archived",
}
registerEnumType(AdStatus, {
  name: "AdStatus",
  description: "adStatus   (car or property)",
});
