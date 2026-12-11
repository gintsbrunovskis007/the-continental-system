import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoomTypesService } from './room-types.service.js';
import { RoomTypesController } from './room-types.controller.js';
import { RoomType } from './entities/room-type.entity.js';
import { RoomAmenity } from '../room-amenities/entities/room-amenity.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([RoomType, RoomAmenity])],
  controllers: [RoomTypesController],
  providers: [RoomTypesService],
})
export class RoomTypesModule {}
