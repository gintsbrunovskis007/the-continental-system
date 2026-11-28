import { Injectable } from '@nestjs/common';
import { CreateRoomViewDto } from './dto/create-room-view.dto.js';
import { UpdateRoomViewDto } from './dto/update-room-view.dto.js';

@Injectable()
export class RoomViewsService {
  create(createRoomViewDto: CreateRoomViewDto) {
    return 'This action adds a new roomView';
  }

  findAll() {
    return `This action returns all roomViews`;
  }

  findOne(id: number) {
    return `This action returns a #${id} roomView`;
  }

  update(id: number, updateRoomViewDto: UpdateRoomViewDto) {
    return `This action updates a #${id} roomView`;
  }

  remove(id: number) {
    return `This action removes a #${id} roomView`;
  }
}
