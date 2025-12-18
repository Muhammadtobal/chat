import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from "class-validator";

@ValidatorConstraint({ name: "IsNumberStringArray", async: false })
export class IsNumberStringArray implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    if (!Array.isArray(value)) return false;
    return value.every((v) => typeof v === "string" && /^\d+$/.test(v));
  }

  defaultMessage(args: ValidationArguments) {
    return `Each element in ${args.property} must be a number string`;
  }
}
