import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Hotel } from '../../hotels/entities/hotel.entity.js';
import { RoomAmenity } from '../../room-amenities/entities/room-amenity.entity.js';
import { RoomView } from '../../room-views/entities/room-view.entity.js';
import { RoomType } from '../../room-types/entities/room-type.entity.js';
import { Room } from '../../rooms/entities/room.entity.js';
import { HotelService } from '../../hotel-services/entities/hotel-service.entity.js';
import { Reservation } from '../../reservations/entities/reservation.entity.js';
import { Payment } from '../../payments/entities/payment.entity.js';
import { seedUsers } from './user.seeder.js';
import { seedHotels } from './hotel.seeder.js';
import { seedRoomAmenitys } from './room-amenity.seeder.js';
import { seedRoomViews } from './room-view.seeder.js';
import { seedRoomTypes } from './room-type.seeder.js';
import { seedRooms } from './room.seeder.js';
import { seedHotelServices } from './hotel-service.seeder.js';
import { seedReservations } from './reservation.seeder.js';
import { seedPayments } from './payment.seeder.js';

const logger = new Logger('Seed');

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [
    User,
    Hotel,
    RoomAmenity,
    RoomView,
    RoomType,
    Room,
    HotelService,
    Reservation,
    Payment,
  ],
  synchronize: false,
});

async function seed(): Promise<void> {
  await dataSource.initialize();

  try {
    await dataSource.transaction(async (manager) => {
      const users = await seedUsers(manager);
      const hotels = await seedHotels(manager);
      const roomAmenitys = await seedRoomAmenitys(manager);
      const roomViews = await seedRoomViews(manager);
      const roomTypes = await seedRoomTypes(manager, roomAmenitys);
      const rooms = await seedRooms(manager, hotels, roomTypes, roomViews);
      const hotelServices = await seedHotelServices(manager);
      const reservations = await seedReservations(
        manager,
        rooms,
        hotelServices,
      );
      const payments = await seedPayments(manager, reservations);

      logger.log(`Seeded ${users.length} users`);
      logger.log(`Seeded ${hotels.length} hotels`);
      logger.log(`Seeded ${roomAmenitys.length} room amenities`);
      logger.log(`Seeded ${roomViews.length} room views`);
      logger.log(`Seeded ${roomTypes.length} room types`);
      logger.log(`Seeded ${rooms.length} rooms`);
      logger.log(`Seeded ${hotelServices.length} hotel services`);
      logger.log(`Seeded ${reservations.length} reservations`);
      logger.log(`Seeded ${payments.length} payments`);
    });
  } finally {
    await dataSource.destroy();
  }
}

try {
  await seed();
  logger.log('Seeding completed successfully');
} catch (error) {
  logger.error(
    'Seeding failed',
    error instanceof Error ? error.stack : String(error),
  );
  process.exitCode = 1;
}
