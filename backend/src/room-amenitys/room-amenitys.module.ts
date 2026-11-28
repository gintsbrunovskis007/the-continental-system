import { Module } from '@nestjs/common';
import { RoomAmenitysService } from './room-amenitys.service.js';
import { RoomAmenitysController } from './room-amenitys.controller.js';

@Module({
  controllers: [RoomAmenitysController],
  providers: [RoomAmenitysService],
})
export class RoomAmenitysModule {}
