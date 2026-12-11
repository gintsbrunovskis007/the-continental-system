import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Repository } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { Role } from '../src/auth/enums/role.enum.js';
import { Hotel } from '../src/hotels/entities/hotel.entity.js';
import { PaymentMethod } from '../src/payments/enums/payment-method.enum.js';
import { Payment } from '../src/payments/entities/payment.entity.js';
import { Reservation } from '../src/reservations/entities/reservation.entity.js';
import { RoomTypeName } from '../src/room-types/enums/room-type-name.enum.js';
import { RoomType } from '../src/room-types/entities/room-type.entity.js';
import { Room } from '../src/rooms/entities/room.entity.js';
import { User } from '../src/users/entities/user.entity.js';

describe('Delete constraints (e2e)', () => {
  let app: INestApplication;
  let hotelRepository: Repository<Hotel>;
  let roomTypeRepository: Repository<RoomType>;
  let roomRepository: Repository<Room>;
  let reservationRepository: Repository<Reservation>;
  let paymentRepository: Repository<Payment>;
  let userRepository: Repository<User>;

  let admin: { Authorization: string };

  let hotel: Hotel;
  let roomType: RoomType;
  let room: Room;
  let user: User;
  let reservation: Reservation;
  let payment: Payment;

  const seed = Date.now();

  const server = () => request(app.getHttpServer());

  const login = async () => {
    const response = await server()
      .post('/auth/login')
      .send({
        email: process.env.TEST_ADMIN_EMAIL,
        password: process.env.TEST_ADMIN_PASSWORD,
      })
      .expect(200);

    expect(response.body.user.role).toBe(Role.ADMIN);

    return { Authorization: `Bearer ${response.body.accessToken}` };
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    hotelRepository = moduleRef.get(getRepositoryToken(Hotel));
    roomTypeRepository = moduleRef.get(getRepositoryToken(RoomType));
    roomRepository = moduleRef.get(getRepositoryToken(Room));
    reservationRepository = moduleRef.get(getRepositoryToken(Reservation));
    paymentRepository = moduleRef.get(getRepositoryToken(Payment));
    userRepository = moduleRef.get(getRepositoryToken(User));

    admin = await login();

    hotel = await hotelRepository.save(
      hotelRepository.create({
        name: `E2E Delete Hotel ${seed}`,
        country: 'LV',
        city: 'Riga',
        address: 'Brivibas iela 1',
        email: `e2e-delete-${seed}@example.com`,
        phoneNumber: `+3712${String(seed % 10000000).padStart(7, '0')}`,
      }),
    );

    roomType = await roomTypeRepository.save(
      roomTypeRepository.create({
        name: RoomTypeName.DOUBLE,
        maxOccupancy: 2,
        basePrice: 100,
      }),
    );

    room = await roomRepository.save(
      roomRepository.create({
        number: seed % 100000,
        priceAdjustment: 0,
        hotel,
        roomType,
        roomViews: [],
      }),
    );

    const password = 'Password123';

    user = await userRepository.save(
      userRepository.create({
        firstName: 'E2E',
        lastName: 'Delete',
        email: `e2e-delete-user-${seed}@example.com`,
        password,
        dateOfBirth: new Date('1995-05-15'),
        phoneNumber: `+3713${String(seed % 10000000).padStart(7, '0')}`,
      }),
    );

    reservation = await reservationRepository.save(
      reservationRepository.create({
        checkIn: new Date('2030-01-01'),
        checkOut: new Date('2030-01-03'),
        totalPrice: 200,
        user,
        room,
      }),
    );

    payment = await paymentRepository.save(
      paymentRepository.create({
        amount: 200,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        reservation,
      }),
    );
  });

  afterAll(async () => {
    if (payment) {
      await paymentRepository.delete({ id: payment.id });
    }

    if (reservation) {
      await reservationRepository.delete({ id: reservation.id });
    }

    if (room) {
      await roomRepository.delete({ id: room.id });
    }

    if (roomType) {
      await roomTypeRepository.delete({ id: roomType.id });
    }

    if (hotel) {
      await hotelRepository.delete({ id: hotel.id });
    }

    if (user) {
      await userRepository.delete({ id: user.id });
    }

    await app?.close();
  });

  it('returns 409 when deleting a hotel that still has rooms', async () => {
    await server().delete(`/hotels/${hotel.id}`).set(admin).expect(409);

    expect(await hotelRepository.existsBy({ id: hotel.id })).toBe(true);
  });

  it('returns 409 when deleting a room type that still has rooms', async () => {
    await server().delete(`/room-types/${roomType.id}`).set(admin).expect(409);

    expect(await roomTypeRepository.existsBy({ id: roomType.id })).toBe(true);
  });

  it('returns 409 when deleting a room that still has reservations', async () => {
    await server().delete(`/rooms/${room.id}`).set(admin).expect(409);

    expect(await roomRepository.existsBy({ id: room.id })).toBe(true);
  });

  it('returns 409 when deleting a reservation that has a payment', async () => {
    await server()
      .delete(`/reservations/${reservation.id}`)
      .set(admin)
      .expect(409);

    expect(await reservationRepository.existsBy({ id: reservation.id })).toBe(
      true,
    );
  });

  it('soft-deletes a user that still has reservations', async () => {
    await server().delete(`/users/${user.id}`).set(admin).expect(200);

    const deleted = await userRepository.findOne({
      where: { id: user.id },
      withDeleted: true,
    });

    expect(deleted?.deletedAt).not.toBeNull();
    expect(await reservationRepository.existsBy({ id: reservation.id })).toBe(
      true,
    );
  });
});
