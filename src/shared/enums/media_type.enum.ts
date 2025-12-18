import { registerEnumType } from "@nestjs/graphql";

export enum MediaType {
  IMAGE = "image",
  VIDEO = "video",
}
registerEnumType(MediaType, {
  name: "MediaType",
  description: "MediaType (image or video)",
});
