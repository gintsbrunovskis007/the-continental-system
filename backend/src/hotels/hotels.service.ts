import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateHotelDto } from './dto/create-hotel.dto.js';
import { UpdateHotelDto } from './dto/update-hotel.dto.js';
import { QueryFailedError, Repository } from 'typeorm';
import { Hotel } from './entities/hotel.entity.js';
import { isForeignKeyViolation } from '../common/database-errors.js';

@Injectable()
export class HotelsService {
  constructor(
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,
  ) {}

  private async saveHotel(hotel: Hotel) {
    try {
      return await this.hotelRepository.save(hotel);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const { code } = error.driverError as { code?: string };

        if (code === '23505' || code === 'ER_DUP_ENTRY') {
          throw new ConflictException('Email or phone number already in use');
        }
      }

      throw error;
    }
  }

  async create(createHotelDto: CreateHotelDto) {
    const hotel = this.hotelRepository.create({
      name: createHotelDto.name,
      country: createHotelDto.country,
      city: createHotelDto.city,
      address: createHotelDto.address,
      email: createHotelDto.email,
      phoneNumber: createHotelDto.phoneNumber,
    });

    const savedHotel = await this.saveHotel(hotel);

    return savedHotel;
  }

  async findOne(id: number) {
    const hotel = await this.hotelRepository.findOneBy({ id: id });

    if (!hotel) {
      throw new NotFoundException(`Hotel with ID ${id} not found`);
    }

    return hotel;
  }

  async findAll() {
    return this.hotelRepository.find();
  }

  async update(id: number, updateHotelDto: UpdateHotelDto) {
    const hotel = await this.hotelRepository.findOne({ where: { id } });

    if (!hotel) {
      throw new NotFoundException(`Hotel with ID ${id} not found`);
    }

    if (updateHotelDto.name !== undefined) {
      hotel.name = updateHotelDto.name;
    }

    if (updateHotelDto.country !== undefined) {
      hotel.country = updateHotelDto.country;
    }

    if (updateHotelDto.city !== undefined) {
      hotel.city = updateHotelDto.city;
    }

    if (updateHotelDto.address !== undefined) {
      hotel.address = updateHotelDto.address;
    }

    if (updateHotelDto.email !== undefined) {
      hotel.email = updateHotelDto.email;
    }

    if (updateHotelDto.phoneNumber !== undefined) {
      hotel.phoneNumber = updateHotelDto.phoneNumber;
    }

    const savedHotel = await this.saveHotel(hotel);

    return savedHotel;
  }

  async delete(id: number) {
    const hotel = await this.hotelRepository.findOne({ where: { id } });

    if (!hotel) {
      throw new NotFoundException(`Hotel with ID ${id} not found`);
    }

    try {
      await this.hotelRepository.remove(hotel);
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new ConflictException(
          'Hotel cannot be deleted because it still has rooms',
        );
      }

      throw error;
    }

    return {
      message: `Hotel with ID ${id} successfully deleted`,
    };
  }
}
