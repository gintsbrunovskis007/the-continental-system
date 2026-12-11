import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsString, Min } from 'class-validator';

export class CheckAvailabilityDto {
  @IsString()
  city: string;

  @IsDateString()
  checkIn: string;

  @IsDateString()
  checkOut: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  guests: number;
}
