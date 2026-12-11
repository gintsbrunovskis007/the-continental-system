import { IsEnum, IsNotEmpty, IsInt } from 'class-validator';
import { PaymentMethod } from '../enums/payment-method.enum.js';

export class CreatePaymentDto {
  @IsEnum(PaymentMethod)
  @IsNotEmpty()
  paymentMethod: PaymentMethod;

  @IsInt()
  @IsNotEmpty()
  reservationId: number;
}
