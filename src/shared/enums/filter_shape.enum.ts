import { registerEnumType } from "@nestjs/graphql";

export enum FilterShape {
  TOGGLE = "toggle",
  DROPDOWN = "dropdown",
  CHECKBOX = "checkbox",
  SLIDER = "slider",
  RANGE = "range",
  BUTTON = "button",
}
registerEnumType(FilterShape, {
  name: "FilterShape",
  description: "FilterShape   (button or range.....)",
});
