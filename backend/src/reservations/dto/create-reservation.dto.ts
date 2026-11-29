import { IsInt, Min, IsNumber, IsDateString } from "class-validator";

export class CreateReservationDto {
  @IsDateString()
  checkIn: string;

  @IsDateString()
  checkOut: string;

  @IsNumber()
  @Min(0)
  totalPrice: number;

  @IsInt()
  userId: number;

  @IsInt()
  roomId: number;
}
