import { Injectable } from "@nestjs/common";
import { CreateHotelServiceDto } from "./dto/create-hotel-service.dto.js";
import { UpdateHotelServiceDto } from "./dto/update-hotel-service.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { HotelService } from "./entities/hotel-service.entity.js";

@Injectable()
export class HotelServicesService {
  constructor(
    @InjectRepository(HotelService)
    private readonly hotelServiceRepository: Repository<HotelService>,
  ) {}

  async create(createHotelServiceDto: CreateHotelServiceDto) {
    const hotelService = this.hotelServiceRepository.create({
      name: createHotelServiceDto.name,
      price: createHotelServiceDto.price,
    });

    const savedHotelService =
      await this.hotelServiceRepository.save(hotelService);

    return savedHotelService;
  }

  findAll() {
    return `This action returns all hotelServices`;
  }

  findOne(id: number) {
    return `This action returns a #${id} hotelService`;
  }

  update(id: number, updateHotelServiceDto: UpdateHotelServiceDto) {
    return `This action updates a #${id} hotelService`;
  }

  remove(id: number) {
    return `This action removes a #${id} hotelService`;
  }
}
