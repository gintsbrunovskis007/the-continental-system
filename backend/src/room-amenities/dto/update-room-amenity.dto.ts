import { PartialType } from '@nestjs/mapped-types';
import { CreateRoomAmenityDto } from './create-room-amenity.dto.js';

export class UpdateRoomAmenityDto extends PartialType(CreateRoomAmenityDto, {
  skipNullProperties: false,
}) {}
