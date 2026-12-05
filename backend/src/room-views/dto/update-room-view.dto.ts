import { PartialType } from '@nestjs/mapped-types';
import { CreateRoomViewDto } from './create-room-view.dto.js';

export class UpdateRoomViewDto extends PartialType(CreateRoomViewDto, {
  skipNullProperties: false,
}) {}
