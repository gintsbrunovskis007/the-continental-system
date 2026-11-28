import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateRoomTypeDto } from "./dto/create-room-type.dto.js";
import { UpdateRoomTypeDto } from "./dto/update-room-type.dto.js";
import { RoomType } from "./entities/room-type.entity.js";

@Injectable()
export class RoomTypesService {
  constructor(
    @InjectRepository(RoomType)
    private readonly roomTypeRepository: Repository<RoomType>,
  ) {}

  async create(createRoomTypeDto: CreateRoomTypeDto) {
    const roomType = this.roomTypeRepository.create({
      name: createRoomTypeDto.name,
      max_occupancy: createRoomTypeDto.maxOccupancy,
      base_price: createRoomTypeDto.basePrice,
    });

    const savedRoomType = await this.roomTypeRepository.save(roomType);

    return savedRoomType;
  }

  findAll() {
    return `This action returns all roomType`;
  }

  findOne(id: number) {
    return `This action returns a #${id} roomType`;
  }

  update(id: number, updateRoomTypeDto: UpdateRoomTypeDto) {
    return `This action updates a #${id} roomType`;
  }

  remove(id: number) {
    return `This action removes a #${id} roomType`;
  }
}
