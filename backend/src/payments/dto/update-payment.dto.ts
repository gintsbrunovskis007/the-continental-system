import { PartialType } from "@nestjs/mapped-types";
import { CreatePaymentDto } from "./create-payment.dto.js";
import { PaymentStatus } from "../enums/payment-status.enum.js";
import { IsEnum, IsNotEmpty } from "class-validator";
import { PaymentMethod } from "../enums/payment-method.enum.js";

export class UpdatePaymentDto {
  @IsEnum(PaymentMethod)
  @IsNotEmpty()
  paymentMethod: PaymentMethod;

  @IsEnum(PaymentStatus)
  @IsNotEmpty()
  paymentStatus?: PaymentStatus;
}
