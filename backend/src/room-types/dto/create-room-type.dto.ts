import {
  IsNotEmpty,
  IsEnum,
  IsInt,
  IsNumber,
  Min,
  IsArray,
} from "class-validator";

import { RoomTypeName } from "../enums/room-type-name.enum.js";

export class CreateRoomTypeDto {
  @IsNotEmpty()
  @IsEnum(RoomTypeName)
  name: RoomTypeName;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  maxOccupancy: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  basePrice: number;

  @IsArray()
  @IsInt({ each: true })
  roomAmenityIds: number[];
}
