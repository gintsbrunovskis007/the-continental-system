import {
  IsNotEmpty,
  IsInt,
  IsNumber,
  IsBoolean,
  IsArray,
} from "class-validator";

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

  @IsNotEmpty()
  @IsBoolean()
  isAvailable: boolean;

  @IsArray()
  @IsInt({ each: true })
  roomViewIds: number[];
}
