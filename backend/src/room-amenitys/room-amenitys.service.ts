import { Injectable } from "@nestjs/common";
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
