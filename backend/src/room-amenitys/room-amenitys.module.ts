import { Module } from "@nestjs/common";
import { RoomAmenitysService } from "./room-amenitys.service.js";
import { RoomAmenitysController } from "./room-amenitys.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RoomAmenity } from "./entities/room-amenity.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([RoomAmenity])],
  controllers: [RoomAmenitysController],
  providers: [RoomAmenitysService],
})
export class RoomAmenitysModule {}
