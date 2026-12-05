import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from "@nestjs/common";
import { RoomViewsService } from "./room-views.service.js";
import { CreateRoomViewDto } from "./dto/create-room-view.dto.js";
import { UpdateRoomViewDto } from "./dto/update-room-view.dto.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { Role } from "../auth/enums/role.enum.js";

@Controller("room-views")
export class RoomViewsController {
  constructor(private readonly roomViewsService: RoomViewsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  create(@Body() createRoomViewDto: CreateRoomViewDto) {
    return this.roomViewsService.create(createRoomViewDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.roomViewsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.roomViewsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateRoomViewDto: UpdateRoomViewDto,
  ) {
    return this.roomViewsService.update(id, updateRoomViewDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(":id")
  delete(@Param("id", ParseIntPipe) id: number) {
    return this.roomViewsService.delete(id);
  }
}
