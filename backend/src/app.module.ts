import { Module } from "@nestjs/common";
import { createObserveModule } from "@nestjs/observe";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { UsersModule } from "./users/users.module.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "./auth/auth.module.js";
import { ConfigModule } from "@nestjs/config";
import { HotelsModule } from "./hotels/hotels.module.js";
import { RoomTypesModule } from "./room-types/room-types.module.js";
import { RoomAmenitysModule } from "./room-amenitys/room-amenitys.module.js";
import { RoomViewsModule } from "./room-views/room-views.module.js";
import { RoomsModule } from "./rooms/rooms.module.js";
import { HotelServicesModule } from './hotel-services/hotel-services.module.js';
import { ReservationsModule } from './reservations/reservations.module.js';
import { PaymentsModule } from './payments/payments.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? "YOUR_APP_KEY",
      appSecret: process.env.OBSERVE_APP_SECRET ?? "YOUR_APP_SECRET",
      serviceId: "backend",
    }),
    TypeOrmModule.forRoot({
      type: "postgres",
      host: "localhost",
      port: 5432,
      username: "postgres",
      password: "postgres",
      database: "the_continental",
      autoLoadEntities: true,
      synchronize: true,
    }),
    UsersModule,
    AuthModule,
    HotelsModule,
    RoomTypesModule,
    RoomAmenitysModule,
    RoomViewsModule,
    RoomsModule,
    HotelServicesModule,
    ReservationsModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
