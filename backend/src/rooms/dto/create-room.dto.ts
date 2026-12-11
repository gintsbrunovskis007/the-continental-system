import { IsNotEmpty, IsInt, IsNumber, IsArray } from 'class-validator';

export class CreateRoomDto {
  @IsNotEmpty()
  @IsInt()
  hotelId: number;

  @IsNotEmpty()
  @IsInt()
  number: number;

  @IsNotEmpty()
  @IsInt()
  roomTypeId: number;

  @IsNotEmpty()
  @IsNumber()
  priceAdjustment: number;

  @IsArray()
  @IsInt({ each: true })
  roomViewIds: number[];
}
