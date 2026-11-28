import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RoomAmenitysService } from './room-amenitys.service.js';
import { CreateRoomAmenityDto } from './dto/create-room-amenity.dto.js';
import { UpdateRoomAmenityDto } from './dto/update-room-amenity.dto.js';

@Controller('room-amenitys')
export class RoomAmenitysController {
  constructor(private readonly roomAmenitysService: RoomAmenitysService) {}

  @Post()
  create(@Body() createRoomAmenityDto: CreateRoomAmenityDto) {
    return this.roomAmenitysService.create(createRoomAmenityDto);
  }

  @Get()
  findAll() {
    return this.roomAmenitysService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomAmenitysService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRoomAmenityDto: UpdateRoomAmenityDto) {
    return this.roomAmenitysService.update(+id, updateRoomAmenityDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.roomAmenitysService.remove(+id);
  }
}
