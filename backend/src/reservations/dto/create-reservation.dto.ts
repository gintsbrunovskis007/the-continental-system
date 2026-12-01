import { IsInt, Min, IsNumber, IsDateString, IsArray } from "class-validator";

export class CreateReservationDto {
  @IsDateString()
  checkIn: string;

  @IsDateString()
  checkOut: string;

  @IsInt()
  userId: number;

  @IsInt()
  roomId: number;

  @IsArray()
  @IsInt({ each: true })
  hotelServiceIds: number[];
}
