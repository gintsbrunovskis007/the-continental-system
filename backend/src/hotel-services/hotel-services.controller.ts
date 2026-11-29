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
import { HotelServicesService } from "./hotel-services.service.js";
import { CreateHotelServiceDto } from "./dto/create-hotel-service.dto.js";
import { UpdateHotelServiceDto } from "./dto/update-hotel-service.dto.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { Role } from "../auth/enums/role.enum.js";

@Controller("hotel-services")
export class HotelServicesController {
  constructor(private readonly hotelServicesService: HotelServicesService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  create(@Body() createHotelServiceDto: CreateHotelServiceDto) {
    return this.hotelServicesService.create(createHotelServiceDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.hotelServicesService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.hotelServicesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateHotelServiceDto: UpdateHotelServiceDto,
  ) {
    return this.hotelServicesService.update(id, updateHotelServiceDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(":id")
  delete(@Param("id", ParseIntPipe) id: number) {
    return this.hotelServicesService.delete(id);
  }
}
