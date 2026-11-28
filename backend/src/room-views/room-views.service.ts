import { Injectable } from "@nestjs/common";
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
