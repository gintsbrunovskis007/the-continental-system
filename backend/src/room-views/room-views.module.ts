import { Module } from "@nestjs/common";
import { RoomViewsService } from "./room-views.service.js";
import { RoomViewsController } from "./room-views.controller.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RoomView } from "./entities/room-view.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([RoomView])],
  controllers: [RoomViewsController],
  providers: [RoomViewsService],
})
export class RoomViewsModule {}
