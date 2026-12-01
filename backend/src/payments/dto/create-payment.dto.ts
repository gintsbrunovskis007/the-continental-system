import { IsNumber, Min, IsEnum, IsNotEmpty, IsInt } from "class-validator";
import { PaymentStatus } from "../enums/payment-status.enum.js";
import { PaymentMethod } from "../enums/payment-method.enum.js";

export class CreatePaymentDto {
  @IsEnum(PaymentMethod)
  @IsNotEmpty()
  paymentMethod: PaymentMethod;

  @IsInt()
  @IsNotEmpty()
  reservationId: number;
}
