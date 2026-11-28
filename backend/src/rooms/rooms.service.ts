import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateRoomDto } from "./dto/create-room.dto.js";
import { UpdateRoomDto } from "./dto/update-room.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Room } from "./entities/room.entity.js";
import { Hotel } from "../hotels/entities/hotel.entity.js";
import { RoomType } from "../room-types/entities/room-type.entity.js";

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,

    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,

    @InjectRepository(RoomType)
    private readonly roomTypeRepository: Repository<RoomType>,
  ) {}

  async create(createRoomDto: CreateRoomDto) {
    const hotel = await this.hotelRepository.findOneBy({
      id: createRoomDto.hotelId,
    });

    const roomType = await this.roomTypeRepository.findOneBy({
      id: createRoomDto.roomTypeId,
    });

    if (!hotel) {
      throw new NotFoundException("Hotel not found");
    }

    if (!roomType) {
      throw new NotFoundException("RoomType not found");
    }

    const room = this.roomRepository.create({
      number: createRoomDto.number,
      price_adjustment: createRoomDto.priceAdjustment,
      is_available: createRoomDto.isAvailable,
      hotel,
      roomType,
    });

    const savedRoom = await this.roomRepository.save(room);

    return savedRoom;
  }

  findAll() {
    return `This action returns all rooms`;
  }

  findOne(id: number) {
    return `This action returns a #${id} room`;
  }

  update(id: number, updateRoomDto: UpdateRoomDto) {
    return `This action updates a #${id} room`;
  }

  remove(id: number) {
    return `This action removes a #${id} room`;
  }
}
