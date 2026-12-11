import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateHotelServiceDto } from './dto/create-hotel-service.dto.js';
import { UpdateHotelServiceDto } from './dto/update-hotel-service.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HotelService } from './entities/hotel-service.entity.js';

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

  async findAll() {
    return this.hotelServiceRepository.find();
  }

  async findOne(id: number) {
    const hotelService = await this.hotelServiceRepository.findOneBy({
      id: id,
    });

    if (!hotelService) {
      throw new NotFoundException(`HotelService with ID ${id} not found`);
    }

    return hotelService;
  }

  async update(id: number, updateHotelServiceDto: UpdateHotelServiceDto) {
    const hotelService = await this.hotelServiceRepository.findOne({
      where: { id },
    });

    if (!hotelService) {
      throw new NotFoundException(`HotelService with ID ${id} not found`);
    }

    if (updateHotelServiceDto.name !== undefined) {
      hotelService.name = updateHotelServiceDto.name;
    }

    if (updateHotelServiceDto.price !== undefined) {
      hotelService.price = updateHotelServiceDto.price;
    }

    const savedHotelService =
      await this.hotelServiceRepository.save(hotelService);

    return savedHotelService;
  }

  async delete(id: number) {
    const hotelService = await this.hotelServiceRepository.findOne({
      where: { id },
    });

    if (!hotelService) {
      throw new NotFoundException(`HotelService with ID ${id} not found`);
    }

    await this.hotelServiceRepository.remove(hotelService);

    return {
      message: `HotelService with ID ${id} successfully deleted`,
    };
  }
}
