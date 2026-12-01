import { IsNumber, Min, IsEnum, IsNotEmpty, IsInt } from "class-validator";
import { PaymentStatus } from "../enums/payment-status.enum.js";
import { PaymentMethod } from "../enums/payment-method.enum.js";

export class CreatePaymentDto {
  @IsNumber()
  @Min(0)
  amount: number;

  @IsEnum(PaymentMethod)
  @IsNotEmpty()
  paymentMethod: PaymentMethod;

  @IsEnum(PaymentStatus)
  @IsNotEmpty()
  paymentStatus: PaymentStatus;

  @IsInt()
  @IsNotEmpty()
  reservationId: number;
}
