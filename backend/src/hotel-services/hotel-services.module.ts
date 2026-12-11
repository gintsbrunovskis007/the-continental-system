import { Module } from '@nestjs/common';
import { HotelServicesService } from './hotel-services.service.js';
import { HotelServicesController } from './hotel-services.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HotelService } from './entities/hotel-service.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([HotelService])],
  controllers: [HotelServicesController],
  providers: [HotelServicesService],
})
export class HotelServicesModule {}
