import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateRoomDto } from "./dto/create-room.dto.js";
import { UpdateRoomDto } from "./dto/update-room.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { Room } from "./entities/room.entity.js";
import { Hotel } from "../hotels/entities/hotel.entity.js";
import { RoomType } from "../room-types/entities/room-type.entity.js";
import { RoomView } from "../room-views/entities/room-view.entity.js";

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,

    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,

    @InjectRepository(RoomType)
    private readonly roomTypeRepository: Repository<RoomType>,

    @InjectRepository(RoomView)
    private readonly roomViewRepository: Repository<RoomView>,
  ) {}

  async create(createRoomDto: CreateRoomDto) {
    const hotel = await this.hotelRepository.findOneBy({
      id: createRoomDto.hotelId,
    });

    const roomType = await this.roomTypeRepository.findOneBy({
      id: createRoomDto.roomTypeId,
    });

    const roomViews = await this.roomViewRepository.findBy({
      id: In(createRoomDto.roomViewIds),
    });

    if (!hotel) {
      throw new NotFoundException("Hotel not found");
    }

    if (!roomType) {
      throw new NotFoundException("RoomType not found");
    }

    if (roomViews.length !== createRoomDto.roomViewIds.length) {
      throw new NotFoundException("One or more RoomViews not found");
    }

    const room = this.roomRepository.create({
      number: createRoomDto.number,
      price_adjustment: createRoomDto.priceAdjustment,
      is_available: createRoomDto.isAvailable,
      hotel,
      roomType,
      roomViews,
    });

    const savedRoom = await this.roomRepository.save(room);

    return savedRoom;
  }

  async findAll() {
    return this.roomRepository.find({
      relations: { hotel: true, roomType: true, roomViews: true },
    });
  }

  async findOne(id: number) {
    const room = await this.roomRepository.findOne({
      where: { id },
      relations: {
        hotel: true,
        roomType: true,
        roomViews: true,
      },
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }

    return room;
  }

  async update(id: number, updateRoomDto: UpdateRoomDto) {
    const room = await this.roomRepository.findOne({
      where: { id },
      relations: {
        hotel: true,
        roomType: true,
        roomViews: true,
      },
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }

    if (updateRoomDto.number !== undefined) {
      room.number = updateRoomDto.number;
    }

    if (updateRoomDto.priceAdjustment !== undefined) {
      room.price_adjustment = updateRoomDto.priceAdjustment;
    }

    if (updateRoomDto.isAvailable !== undefined) {
      room.is_available = updateRoomDto.isAvailable;
    }
    if (updateRoomDto.hotelId !== undefined) {
      const hotel = await this.hotelRepository.findOneBy({
        id: updateRoomDto.hotelId,
      });

      if (!hotel) throw new NotFoundException("Hotel not found");

      room.hotel = hotel;
    }

    if (updateRoomDto.roomTypeId !== undefined) {
      const roomType = await this.roomTypeRepository.findOneBy({
        id: updateRoomDto.roomTypeId,
      });

      if (!roomType) throw new NotFoundException("RoomType not found");

      room.roomType = roomType;
    }

    if (updateRoomDto.roomViewIds !== undefined) {
      const roomViews = await this.roomViewRepository.findBy({
        id: In(updateRoomDto.roomViewIds),
      });

      if (roomViews.length !== updateRoomDto.roomViewIds.length) {
        throw new NotFoundException("One or more RoomViews not found");
      }

      room.roomViews = roomViews;
    }

    const savedRoom = await this.roomRepository.save(room);

    return savedRoom;
  }

  async delete(id: number) {
    const room = await this.roomRepository.findOne({ where: { id } });

    if (!room) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }

    await this.roomRepository.remove(room);

    return {
      message: `Room with ID ${id} successfully deleted`,
    };
  }
}
