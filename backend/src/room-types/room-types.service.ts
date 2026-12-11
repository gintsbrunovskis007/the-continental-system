import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { CreateRoomTypeDto } from './dto/create-room-type.dto.js';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto.js';
import { RoomType } from './entities/room-type.entity.js';
import { RoomAmenity } from '../room-amenities/entities/room-amenity.entity.js';
import { isForeignKeyViolation } from '../common/database-errors.js';

@Injectable()
export class RoomTypesService {
  constructor(
    @InjectRepository(RoomType)
    private readonly roomTypeRepository: Repository<RoomType>,

    @InjectRepository(RoomAmenity)
    private readonly roomAmenityRepository: Repository<RoomAmenity>,
  ) {}

  async create(createRoomTypeDto: CreateRoomTypeDto) {
    const roomAmenities = await this.roomAmenityRepository.findBy({
      id: In(createRoomTypeDto.roomAmenityIds),
    });

    if (roomAmenities.length !== createRoomTypeDto.roomAmenityIds.length) {
      throw new NotFoundException('One or more room amenities not found');
    }

    const roomType = this.roomTypeRepository.create({
      name: createRoomTypeDto.name,
      maxOccupancy: createRoomTypeDto.maxOccupancy,
      basePrice: createRoomTypeDto.basePrice,
      roomAmenities,
    });

    const savedRoomType = await this.roomTypeRepository.save(roomType);

    return savedRoomType;
  }

  async findAll() {
    return this.roomTypeRepository.find({
      relations: { roomAmenities: true },
    });
  }

  async findOne(id: number) {
    const roomType = await this.roomTypeRepository.findOne({
      where: { id },
      relations: {
        roomAmenities: true,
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
      relations: { roomAmenities: true },
    });

    if (!roomType) {
      throw new NotFoundException(`RoomType with ID ${id} not found`);
    }

    if (updateRoomTypeDto.name !== undefined) {
      roomType.name = updateRoomTypeDto.name;
    }

    if (updateRoomTypeDto.maxOccupancy !== undefined) {
      roomType.maxOccupancy = updateRoomTypeDto.maxOccupancy;
    }
    if (updateRoomTypeDto.basePrice !== undefined) {
      roomType.basePrice = updateRoomTypeDto.basePrice;
    }

    if (updateRoomTypeDto.roomAmenityIds !== undefined) {
      const roomAmenities = await this.roomAmenityRepository.findBy({
        id: In(updateRoomTypeDto.roomAmenityIds),
      });

      if (roomAmenities.length !== updateRoomTypeDto.roomAmenityIds.length) {
        throw new NotFoundException('One or more room amenities not found');
      }

      roomType.roomAmenities = roomAmenities;
    }

    const savedRoomType = await this.roomTypeRepository.save(roomType);

    return savedRoomType;
  }

  async delete(id: number) {
    const roomType = await this.roomTypeRepository.findOne({ where: { id } });

    if (!roomType) {
      throw new NotFoundException(`RoomType with ID ${id} not found`);
    }

    try {
      await this.roomTypeRepository.remove(roomType);
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new ConflictException(
          'Room type cannot be deleted because it still has rooms',
        );
      }

      throw error;
    }

    return {
      message: `RoomType with ID ${id} successfully deleted`,
    };
  }
}
