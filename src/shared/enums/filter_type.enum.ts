import { registerEnumType } from "@nestjs/graphql";

export enum FilterType {
  CAR = "car",
  PROPERTY = "property",
  Request = "request",
  BROKER = "broker",
}
registerEnumType(FilterType, {
  name: "FilterType",
  description: "filterType   (car or property)",
});
