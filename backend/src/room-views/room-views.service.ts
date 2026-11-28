import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateRoomViewDto } from "./dto/create-room-view.dto.js";
import { UpdateRoomViewDto } from "./dto/update-room-view.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RoomView } from "./entities/room-view.entity.js";

@Injectable()
export class RoomViewsService {
  constructor(
    @InjectRepository(RoomView)
    private readonly roomViewRepository: Repository<RoomView>,
  ) {}

  async create(createRoomViewDto: CreateRoomViewDto) {
    const roomView = this.roomViewRepository.create({
      name: createRoomViewDto.name,
    });

    const savedRoomView = await this.roomViewRepository.save(roomView);

    return savedRoomView;
  }

  async findAll() {
    return this.roomViewRepository.find();
  }

  async findOne(id: number) {
    const roomView = await this.roomViewRepository.findOneBy({ id: id });

    if (!roomView) {
      throw new NotFoundException(`RoomView with ID ${id} not found`);
    }

    return roomView;
  }

  async update(id: number, updateRoomViewDto: UpdateRoomViewDto) {
    const roomView = await this.roomViewRepository.findOne({ where: { id } });

    if (!roomView) {
      throw new NotFoundException(`RoomView with ID ${id} not found`);
    }

    if (updateRoomViewDto.name !== undefined) {
      roomView.name = updateRoomViewDto.name;
    }

    const savedRoomView = this.roomViewRepository.save(roomView);

    return savedRoomView;
  }

  async delete(id: number) {
    const roomView = await this.roomViewRepository.findOne({ where: { id } });

    if (!roomView) {
      throw new NotFoundException(`RoomView with ID ${id} not found`);
    }

    await this.roomViewRepository.remove(roomView);

    return {
      message: `RoomView with ID ${id} successfully deleted`,
    };
  }
}
