import { Module } from "@nestjs/common";
import { RoomsService } from "./rooms.service.js";
import { RoomsController } from "./rooms.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Room } from "./entities/room.entity.js";
import { Hotel } from "../hotels/entities/hotel.entity.js";
import { RoomType } from "../room-types/entities/room-type.entity.js";
import { RoomView } from "../room-views/entities/room-view.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([Room, Hotel, RoomType, RoomView])],
  controllers: [RoomsController],
  providers: [RoomsService],
})
export class RoomsModule {}
