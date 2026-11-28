import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateRoomAmenityDto } from "./dto/create-room-amenity.dto.js";
import { UpdateRoomAmenityDto } from "./dto/update-room-amenity.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RoomAmenity } from "./entities/room-amenity.entity.js";

@Injectable()
export class RoomAmenitysService {
  constructor(
    @InjectRepository(RoomAmenity)
    private readonly roomAmenityRepository: Repository<RoomAmenity>,
  ) {}

  async create(createRoomAmenityDto: CreateRoomAmenityDto) {
    const roomAmenity = await this.roomAmenityRepository.create({
      name: createRoomAmenityDto.name,
    });

    const savedRoomAmenity = await this.roomAmenityRepository.save(roomAmenity);

    return savedRoomAmenity;
  }

  async findAll() {
    return this.roomAmenityRepository.find();
  }

  async findOne(id: number) {
    const roomAmenity = await this.roomAmenityRepository.findOneBy({ id: id });

    if (!roomAmenity) {
      throw new NotFoundException(`RoomAmenity with ID ${id} not found`);
    }

    return roomAmenity;
  }

  async update(id: number, updateRoomAmenityDto: UpdateRoomAmenityDto) {
    const roomAmenity = await this.roomAmenityRepository.findOne({
      where: { id },
    });

    if (!roomAmenity) {
      throw new NotFoundException(`RoomAmenity with ID ${id} not found`);
    }

    if (updateRoomAmenityDto.name !== undefined) {
      roomAmenity.name = updateRoomAmenityDto.name;
    }

    const savedRoomAmenity = this.roomAmenityRepository.save(roomAmenity);

    return savedRoomAmenity;
  }

  async delete(id: number) {
    const roomAmenity = await this.roomAmenityRepository.findOne({
      where: { id },
    });

    if (!roomAmenity) {
      throw new NotFoundException(`RoomAmenity with ID ${id} not found`);
    }

    await this.roomAmenityRepository.remove(roomAmenity);

    return {
      message: `RoomAmenity with ID ${id} successfully deleted`,
    };
  }
}
