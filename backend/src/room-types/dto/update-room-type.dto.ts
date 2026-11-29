import { IsArray, IsOptional, IsInt } from "class-validator";
import { PartialType } from "@nestjs/mapped-types";
import { CreateRoomTypeDto } from "./create-room-type.dto.js";

export class UpdateRoomTypeDto extends PartialType(CreateRoomTypeDto) {
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  roomAmenityIds?: number[];
}
