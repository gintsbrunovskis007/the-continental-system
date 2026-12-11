import { Module } from '@nestjs/common';
import { RoomAmenitiesService } from './room-amenities.service.js';
import { RoomAmenitiesController } from './room-amenities.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoomAmenity } from './entities/room-amenity.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([RoomAmenity])],
  controllers: [RoomAmenitiesController],
  providers: [RoomAmenitiesService],
})
export class RoomAmenitiesModule {}
