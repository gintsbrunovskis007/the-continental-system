import { Injectable } from '@nestjs/common';
import { CreateRoomAmenityDto } from './dto/create-room-amenity.dto.js';
import { UpdateRoomAmenityDto } from './dto/update-room-amenity.dto.js';

@Injectable()
export class RoomAmenitysService {
  create(createRoomAmenityDto: CreateRoomAmenityDto) {
    return 'This action adds a new roomAmenity';
  }

  findAll() {
    return `This action returns all roomAmenitys`;
  }

  findOne(id: number) {
    return `This action returns a #${id} roomAmenity`;
  }

  update(id: number, updateRoomAmenityDto: UpdateRoomAmenityDto) {
    return `This action updates a #${id} roomAmenity`;
  }

  remove(id: number) {
    return `This action removes a #${id} roomAmenity`;
  }
}
