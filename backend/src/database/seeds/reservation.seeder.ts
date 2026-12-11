import type { EntityManager } from 'typeorm';
import { Reservation } from '../../reservations/entities/reservation.entity.js';
import { ReservationStatus } from '../../reservations/enums/reservation-status.enum.js';
import { User } from '../../users/entities/user.entity.js';
import type { Room } from '../../rooms/entities/room.entity.js';
import type { HotelService } from '../../hotel-services/entities/hotel-service.entity.js';
import { noahEmail, oliviaEmail, testUserEmail } from './user.seeder.js';

type SeedReservation = {
  userEmail: string;
  hotel: string;
  roomNumber: number;
  checkInOffset: number;
  nights: number;
  reservationStatus: ReservationStatus;
  hotelServices: string[];
};

function addDays(days: number): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

export async function seedReservations(
  manager: EntityManager,
  rooms: Room[],
  hotelServices: HotelService[],
): Promise<Reservation[]> {
  const reservations: SeedReservation[] = [
    {
      userEmail: testUserEmail,
      hotel: 'The Continental Moscow',
      roomNumber: 102,
      checkInOffset: 7,
      nights: 3,
      reservationStatus: ReservationStatus.CONFIRMED,
      hotelServices: ['Breakfast', 'Secure Parking'],
    },
    {
      userEmail: oliviaEmail,
      hotel: 'The Continental Riga',
      roomNumber: 201,
      checkInOffset: 14,
      nights: 2,
      reservationStatus: ReservationStatus.PENDING,
      hotelServices: ['Breakfast'],
    },
    {
      userEmail: noahEmail,
      hotel: 'The Continental Moscow',
      roomNumber: 201,
      checkInOffset: 21,
      nights: 5,
      reservationStatus: ReservationStatus.CONFIRMED,
      hotelServices: ['Airport Shuttle', 'Spa Access', 'Room Service'],
    },
    {
      userEmail: oliviaEmail,
      hotel: 'The Continental Moscow',
      roomNumber: 101,
      checkInOffset: -30,
      nights: 2,
      reservationStatus: ReservationStatus.CANCELLED,
      hotelServices: [],
    },
  ];

  const hotelServicesByName = new Map(
    hotelServices.map((hotelService) => [hotelService.name, hotelService]),
  );

  const seeded: Reservation[] = [];

  for (const seed of reservations) {
    const user = await manager.findOne(User, {
      where: { email: seed.userEmail },
    });

    const room = rooms.find(
      (candidate) =>
        candidate.number === seed.roomNumber &&
        candidate.hotel.name === seed.hotel,
    );

    if (!user || !room) {
      continue;
    }

    const checkIn = addDays(seed.checkInOffset);
    const checkOut = addDays(seed.checkInOffset + seed.nights);

    let reservation = await manager.findOne(Reservation, {
      where: {
        user: { id: user.id },
        room: { id: room.id },
        checkIn: checkIn,
      },
    });

    if (!reservation) {
      const selectedHotelServices = seed.hotelServices
        .map((name) => hotelServicesByName.get(name))
        .filter((hotelService): hotelService is HotelService => !!hotelService);

      const nightlyPrice =
        Number(room.roomType.basePrice) + Number(room.priceAdjustment);
      const servicesPerNight = selectedHotelServices.reduce(
        (total, hotelService) => total + Number(hotelService.price),
        0,
      );

      reservation = manager.create(Reservation, {
        checkIn: checkIn,
        checkOut: checkOut,
        totalPrice: (nightlyPrice + servicesPerNight) * seed.nights,
        reservationStatus: seed.reservationStatus,
        user,
        room,
        hotelServices: selectedHotelServices,
      });
    }

    seeded.push(await manager.save(reservation));
  }

  return seeded;
}
