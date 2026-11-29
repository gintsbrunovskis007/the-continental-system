import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { CreateRoomTypeDto } from "./dto/create-room-type.dto.js";
import { UpdateRoomTypeDto } from "./dto/update-room-type.dto.js";
import { RoomType } from "./entities/room-type.entity.js";
import { RoomAmenity } from "../room-amenitys/entities/room-amenity.entity.js";

@Injectable()
export class RoomTypesService {
  constructor(
    @InjectRepository(RoomType)
    private readonly roomTypeRepository: Repository<RoomType>,

    @InjectRepository(RoomAmenity)
    private readonly roomAmenityRepository: Repository<RoomAmenity>,
  ) {}

  async create(createRoomTypeDto: CreateRoomTypeDto) {
    const roomAmenitys = await this.roomAmenityRepository.findBy({
      id: In(createRoomTypeDto.roomAmenityIds),
    });

    if (roomAmenitys.length !== createRoomTypeDto.roomAmenityIds.length) {
      throw new NotFoundException("One or more RoomAmenitys not found");
    }

    const roomType = this.roomTypeRepository.create({
      name: createRoomTypeDto.name,
      max_occupancy: createRoomTypeDto.maxOccupancy,
      base_price: createRoomTypeDto.basePrice,
      roomAmenitys,
    });

    const savedRoomType = await this.roomTypeRepository.save(roomType);

    return savedRoomType;
  }

  async findAll() {
    return this.roomTypeRepository.find({
      relations: { roomAmenitys: true },
    });
  }

  async findOne(id: number) {
    const roomType = await this.roomTypeRepository.findOne({
      where: { id },
      relations: {
        roomAmenitys: true,
      },
    });

    if (!roomType) {
      throw new NotFoundException(`RoomType with ID ${id} not found`);
    }

    return roomType;
  }

  async update(id: number, updateRoomTypeDto: UpdateRoomTypeDto) {
    const roomType = await this.roomTypeRepository.findOne({
      where: { id },
      relations: { roomAmenitys: true },
    });

    if (!roomType) {
      throw new NotFoundException(`RoomType with ID ${id} not found`);
    }

    if (updateRoomTypeDto.name !== undefined) {
      roomType.name = updateRoomTypeDto.name;
    }

    if (updateRoomTypeDto.maxOccupancy !== undefined) {
      roomType.max_occupancy = updateRoomTypeDto.maxOccupancy;
    }
    if (updateRoomTypeDto.basePrice !== undefined) {
      roomType.base_price = updateRoomTypeDto.basePrice;
    }

    if (updateRoomTypeDto.roomAmenityIds !== undefined) {
      const roomAmenitys = await this.roomAmenityRepository.findBy({
        id: In(updateRoomTypeDto.roomAmenityIds),
      });

      if (roomAmenitys.length !== updateRoomTypeDto.roomAmenityIds.length) {
        throw new NotFoundException("One or more RoomAmenitys not found");
      }

      roomType.roomAmenitys = roomAmenitys;
    }

    const savedRoomType = await this.roomTypeRepository.save(roomType);

    return savedRoomType;
  }

  async delete(id: number) {
    const roomType = await this.roomTypeRepository.findOne({ where: { id } });

    if (!roomType) {
      throw new NotFoundException(`RoomType with ID ${id} not found`);
    }

    await this.roomTypeRepository.remove(roomType);

    return {
      message: `RoomType with ID ${id} successfully deleted`,
    };
  }
}
