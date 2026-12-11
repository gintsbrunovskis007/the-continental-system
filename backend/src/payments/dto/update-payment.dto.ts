import { IsEnum, ValidateIf } from 'class-validator';
import { PaymentStatus } from '../enums/payment-status.enum.js';
import { PaymentMethod } from '../enums/payment-method.enum.js';

export class UpdatePaymentDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;
}
