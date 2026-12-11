import { PartialType } from '@nestjs/mapped-types';
import { CreateHotelServiceDto } from './create-hotel-service.dto.js';

export class UpdateHotelServiceDto extends PartialType(CreateHotelServiceDto, {
  skipNullProperties: false,
}) {}
