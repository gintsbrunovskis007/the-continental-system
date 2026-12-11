import { Module } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import { ReservationsController } from './reservations.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from './entities/reservation.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Room } from '../rooms/entities/room.entity.js';
import { RoomType } from '../room-types/entities/room-type.entity.js';
import { Payment } from '../payments/entities/payment.entity.js';
import { HotelService } from '../hotel-services/entities/hotel-service.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Reservation,
      User,
      Room,
      RoomType,
      Payment,
      HotelService,
    ]),
  ],
  controllers: [ReservationsController],
  providers: [ReservationsService],
})
export class ReservationsModule {}
