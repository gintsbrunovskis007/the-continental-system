import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { HotelServicesService } from './hotel-services.service.js';
import { CreateHotelServiceDto } from './dto/create-hotel-service.dto.js';
import { UpdateHotelServiceDto } from './dto/update-hotel-service.dto.js';

@Controller('hotel-services')
export class HotelServicesController {
  constructor(private readonly hotelServicesService: HotelServicesService) {}

  @Post()
  create(@Body() createHotelServiceDto: CreateHotelServiceDto) {
    return this.hotelServicesService.create(createHotelServiceDto);
  }

  @Get()
  findAll() {
    return this.hotelServicesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.hotelServicesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateHotelServiceDto: UpdateHotelServiceDto) {
    return this.hotelServicesService.update(+id, updateHotelServiceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.hotelServicesService.remove(+id);
  }
}
