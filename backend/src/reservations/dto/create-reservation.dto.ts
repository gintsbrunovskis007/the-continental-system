import { IsInt, Min, IsNumber, IsDateString } from "class-validator";

export class CreateReservationDto {
  @IsDateString()
  checkIn: string;

  @IsDateString()
  checkOut: string;

  @IsInt()
  userId: number;

  @IsInt()
  roomId: number;
}
