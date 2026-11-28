import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RoomViewsService } from './room-views.service.js';
import { CreateRoomViewDto } from './dto/create-room-view.dto.js';
import { UpdateRoomViewDto } from './dto/update-room-view.dto.js';

@Controller('room-views')
export class RoomViewsController {
  constructor(private readonly roomViewsService: RoomViewsService) {}

  @Post()
  create(@Body() createRoomViewDto: CreateRoomViewDto) {
    return this.roomViewsService.create(createRoomViewDto);
  }

  @Get()
  findAll() {
    return this.roomViewsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomViewsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRoomViewDto: UpdateRoomViewDto) {
    return this.roomViewsService.update(+id, updateRoomViewDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.roomViewsService.remove(+id);
  }
}
