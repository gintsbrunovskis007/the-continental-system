import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { In, Repository } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { Hotel } from '../src/hotels/entities/hotel.entity.js';
import { HotelService } from '../src/hotel-services/entities/hotel-service.entity.js';
import { ReservationStatus } from '../src/reservations/enums/reservation-status.enum.js';
import { Reservation } from '../src/reservations/entities/reservation.entity.js';
import { RoomType } from '../src/room-types/entities/room-type.entity.js';
import { Room } from '../src/rooms/entities/room.entity.js';

type Auth = { Authorization: string; id: number };

const authHeader = (auth: Auth) => ({ Authorization: auth.Authorization });

describe('Reservations (e2e)', () => {
  let app: INestApplication;
  let reservationRepository: Repository<Reservation>;
  let roomRepository: Repository<Room>;
  let roomTypeRepository: Repository<RoomType>;
  let hotelServiceRepository: Repository<HotelService>;
  let hotelRepository: Repository<Hotel>;

  const seed = Date.now();
  let counter = 0;
  const createdReservationIds: number[] = [];
  const createdRoomIds: number[] = [];
  const createdRoomTypeIds: number[] = [];
  const createdHotelServiceIds: number[] = [];
  const createdHotelIds: number[] = [];
  const createdUserIds: number[] = [];
  const missingId = 999999999;

  let admin: Auth;
  let user: Auth;
  let secondUser: Auth;

  const server = () => request(app.getHttpServer());

  const next = () => (counter += 1);

  const login = async (email: string, password: string): Promise<Auth> => {
    const response = await server()
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    return {
      Authorization: `Bearer ${response.body.accessToken}`,
      id: Number(response.body.user.id),
    };
  };

  const createHotel = async () => {
    const digits = String(next() % 1000000).padStart(6, '0');

    const response = await server()
      .post('/hotels')
      .set(authHeader(admin))
      .send({
        name: `E2E Reservation Hotel ${next()}`,
        country: 'LV',
        city: 'Riga',
        address: 'Brivibas iela 1',
        email: `e2e-reservation-${seed}-${next()}@example.com`,
        phoneNumber: `+37128${digits}`,
      })
      .expect(201);

    createdHotelIds.push(Number(response.body.id));

    return response.body;
  };

  const createRoomType = async () => {
    const response = await server()
      .post('/room-types')
      .set(authHeader(admin))
      .send({
        name: 'DOUBLE',
        maxOccupancy: 2,
        basePrice: 100,
        roomAmenityIds: [],
      })
      .expect(201);

    createdRoomTypeIds.push(Number(response.body.id));

    return response.body;
  };

  const createRoom = async () => {
    const hotel = await createHotel();
    const roomType = await createRoomType();

    const response = await server()
      .post('/rooms')
      .set(authHeader(admin))
      .send({
        hotelId: hotel.id,
        number: next(),
        roomTypeId: roomType.id,
        priceAdjustment: 20,
        roomViewIds: [],
      })
      .expect(201);

    createdRoomIds.push(Number(response.body.id));

    return response.body;
  };

  const createHotelService = async (price = 30) => {
    const response = await server()
      .post('/hotel-services')
      .set(authHeader(admin))
      .send({ name: `e2e-reservation-service-${seed}-${next()}`, price })
      .expect(201);

    createdHotelServiceIds.push(Number(response.body.id));

    return response.body;
  };

  const reservationPayload = (
    roomId: number,
    userId: number,
    overrides: Record<string, unknown> = {},
  ) => ({
    checkIn: '2031-01-10',
    checkOut: '2031-01-12',
    userId,
    roomId,
    hotelServiceIds: [],
    ...overrides,
  });

  const createReservation = async (
    roomId: number,
    userId: number,
    auth: Auth,
    overrides: Record<string, unknown> = {},
  ) => {
    const response = await server()
      .post('/reservations')
      .set(authHeader(auth))
      .send(reservationPayload(roomId, userId, overrides))
      .expect(201);

    createdReservationIds.push(Number(response.body.id));

    return response.body;
  };

  beforeAll(async () => {
    if (
      !process.env.TEST_ADMIN_EMAIL ||
      !process.env.TEST_ADMIN_PASSWORD ||
      !process.env.TEST_USER_EMAIL ||
      !process.env.TEST_USER_PASSWORD
    ) {
      throw new Error(
        'Set TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD, TEST_USER_EMAIL and TEST_USER_PASSWORD.',
      );
    }

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    reservationRepository = moduleRef.get(getRepositoryToken(Reservation));
    roomRepository = moduleRef.get(getRepositoryToken(Room));
    roomTypeRepository = moduleRef.get(getRepositoryToken(RoomType));
    hotelServiceRepository = moduleRef.get(getRepositoryToken(HotelService));
    hotelRepository = moduleRef.get(getRepositoryToken(Hotel));

    admin = await login(
      process.env.TEST_ADMIN_EMAIL,
      process.env.TEST_ADMIN_PASSWORD,
    );
    user = await login(
      process.env.TEST_USER_EMAIL,
      process.env.TEST_USER_PASSWORD,
    );

    const secondUserEmail = `e2e-reservation-user-${seed}@example.com`;
    const secondUserPhone = `+37128${String((seed + next()) % 1000000).padStart(6, '0')}`;
    const password = 'Password123';

    const createdUserResponse = await server()
      .post('/users')
      .send({
        firstName: 'Second',
        lastName: 'User',
        email: secondUserEmail,
        password,
        dateOfBirth: '1995-05-15',
        phoneNumber: secondUserPhone,
      })
      .expect(201);

    createdUserIds.push(Number(createdUserResponse.body.id));

    secondUser = await login(secondUserEmail, password);
  });

  afterAll(async () => {
    if (createdReservationIds.length > 0) {
      await reservationRepository.delete({ id: In(createdReservationIds) });
    }

    if (createdRoomIds.length > 0) {
      await roomRepository.delete({ id: In(createdRoomIds) });
    }

    if (createdRoomTypeIds.length > 0) {
      await roomTypeRepository.delete({ id: In(createdRoomTypeIds) });
    }

    if (createdHotelServiceIds.length > 0) {
      await hotelServiceRepository.delete({
        id: In(createdHotelServiceIds),
      });
    }

    if (createdHotelIds.length > 0) {
      await hotelRepository.delete({ id: In(createdHotelIds) });
    }

    for (const userId of createdUserIds) {
      await server()
        .delete(`/users/${userId}`)
        .set(authHeader(admin))
        .expect(200);
    }

    await app?.close();
  });

  describe('unauthenticated', () => {
    it.each([
      ['post', '/reservations'],
      ['get', '/reservations'],
      ['get', '/reservations/1'],
      ['patch', '/reservations/1'],
      ['delete', '/reservations/1'],
    ] as const)('%s %s returns 401', async (method, url) => {
      await server()[method](url).expect(401);
    });

    it('rejects a malformed token', async () => {
      await server()
        .get('/reservations')
        .set('Authorization', 'Bearer not-a-token')
        .expect(401);
    });
  });

  describe('create', () => {
    it('creates a reservation for the authenticated user', async () => {
      const room = await createRoom();

      const response = await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(reservationPayload(room.id, user.id))
        .expect(201);

      createdReservationIds.push(Number(response.body.id));

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        user: expect.objectContaining({ id: user.id }),
        room: expect.objectContaining({ id: room.id }),
      });
      expect(response.body.user).not.toHaveProperty('password');
      expect(Number(response.body.totalPrice)).toBe(240);
    });

    it('calculates the total price including hotel services', async () => {
      const room = await createRoom();
      const firstService = await createHotelService(30);
      const secondService = await createHotelService(15);

      const response = await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(
          reservationPayload(room.id, user.id, {
            hotelServiceIds: [firstService.id, secondService.id],
          }),
        )
        .expect(201);

      createdReservationIds.push(Number(response.body.id));

      expect(Number(response.body.totalPrice)).toBe(330);
      expect(response.body.hotelServices).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: firstService.id }),
          expect.objectContaining({ id: secondService.id }),
        ]),
      );
    });

    it('allows an admin to create a reservation for another user', async () => {
      const room = await createRoom();

      const response = await server()
        .post('/reservations')
        .set(authHeader(admin))
        .send(reservationPayload(room.id, user.id))
        .expect(201);

      createdReservationIds.push(Number(response.body.id));

      expect(response.body.user).toMatchObject({ id: user.id });
    });

    it('forbids a user from creating a reservation for another user', async () => {
      const room = await createRoom();

      await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(reservationPayload(room.id, secondUser.id))
        .expect(403);
    });

    it('rejects a missing hotel service', async () => {
      const room = await createRoom();

      await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(
          reservationPayload(room.id, user.id, {
            hotelServiceIds: [missingId],
          }),
        )
        .expect(404);
    });

    it('rejects a missing user', async () => {
      const room = await createRoom();

      await server()
        .post('/reservations')
        .set(authHeader(admin))
        .send(reservationPayload(room.id, missingId))
        .expect(404);
    });

    it('rejects a missing room', async () => {
      await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(reservationPayload(missingId, user.id))
        .expect(404);
    });

    it.each([
      [
        'a check-out before the check-in',
        { checkIn: '2031-01-12', checkOut: '2031-01-10' },
      ],
      [
        'a check-out equal to the check-in',
        { checkIn: '2031-01-10', checkOut: '2031-01-10' },
      ],
    ])('rejects %s', async (_label, overrides) => {
      const room = await createRoom();

      await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(reservationPayload(room.id, user.id, overrides))
        .expect(400);
    });

    it.each([
      ['an invalid check-in date', { checkIn: 'not-a-date' }],
      ['a non-numeric user id', { userId: '1' }],
      ['a missing hotel service list', { hotelServiceIds: undefined }],
      ['unknown fields', { guests: 2 }],
    ])('rejects %s', async (_label, overrides) => {
      const room = await createRoom();

      await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(reservationPayload(room.id, user.id, overrides))
        .expect(400);
    });

    it('allows adjacent reservations for the same room', async () => {
      const room = await createRoom();
      await createReservation(room.id, user.id, user);

      const response = await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(
          reservationPayload(room.id, user.id, {
            checkIn: '2031-01-12',
            checkOut: '2031-01-14',
          }),
        )
        .expect(201);

      createdReservationIds.push(Number(response.body.id));
    });

    it('rejects overlapping reservations for the same room', async () => {
      const room = await createRoom();
      await createReservation(room.id, user.id, user);

      await server()
        .post('/reservations')
        .set(authHeader(user))
        .send(
          reservationPayload(room.id, user.id, {
            checkIn: '2031-01-11',
            checkOut: '2031-01-13',
          }),
        )
        .expect(409);
    });
  });

  describe('findAll', () => {
    it('returns every reservation to an admin', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      const response = await server()
        .get('/reservations')
        .set(authHeader(admin))
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: reservation.id }),
        ]),
      );
    });

    it("returns only the authenticated user's reservations", async () => {
      const ownRoom = await createRoom();
      const otherRoom = await createRoom();
      const ownReservation = await createReservation(ownRoom.id, user.id, user);
      const otherReservation = await createReservation(
        otherRoom.id,
        secondUser.id,
        admin,
      );

      const response = await server()
        .get('/reservations')
        .set(authHeader(user))
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: ownReservation.id }),
        ]),
      );
      expect(response.body).not.toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: otherReservation.id }),
        ]),
      );
    });

    it("returns only the second user's reservations to that user", async () => {
      const ownRoom = await createRoom();
      const otherRoom = await createRoom();
      const ownReservation = await createReservation(
        ownRoom.id,
        secondUser.id,
        admin,
      );
      const otherReservation = await createReservation(
        otherRoom.id,
        user.id,
        user,
      );

      const response = await server()
        .get('/reservations')
        .set(authHeader(secondUser))
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: ownReservation.id }),
        ]),
      );
      expect(response.body).not.toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: otherReservation.id }),
        ]),
      );
    });
  });

  describe('findOne', () => {
    it('returns a reservation to its owner', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      const response = await server()
        .get(`/reservations/${reservation.id}`)
        .set(authHeader(user))
        .expect(200);

      expect(response.body).toMatchObject({
        id: reservation.id,
        reservationStatus: ReservationStatus.PENDING,
      });
    });

    it('returns any reservation to an admin', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      const response = await server()
        .get(`/reservations/${reservation.id}`)
        .set(authHeader(admin))
        .expect(200);

      expect(response.body).toMatchObject({ id: reservation.id });
    });

    it("forbids a user from reading another user's reservation", async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      await server()
        .get(`/reservations/${reservation.id}`)
        .set(authHeader(secondUser))
        .expect(403);
    });

    it('returns 404 for a missing reservation', async () => {
      await server()
        .get(`/reservations/${missingId}`)
        .set(authHeader(user))
        .expect(404);
    });

    it('returns 400 for a non-numeric id', async () => {
      await server().get('/reservations/abc').set(authHeader(user)).expect(400);
    });
  });

  describe('update', () => {
    it('allows the owner to update a pending reservation', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      const response = await server()
        .patch(`/reservations/${reservation.id}`)
        .set(authHeader(user))
        .send({ checkOut: '2031-01-13' })
        .expect(200);

      expect(response.body).toMatchObject({ id: reservation.id });
      expect(response.body.user).not.toHaveProperty('password');
      expect(Number(response.body.totalPrice)).toBe(360);
    });

    it("allows an admin to update another user's reservation", async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      const response = await server()
        .patch(`/reservations/${reservation.id}`)
        .set(authHeader(admin))
        .send({ checkOut: '2031-01-13' })
        .expect(200);

      expect(response.body).toMatchObject({ id: reservation.id });
      expect(Number(response.body.totalPrice)).toBe(360);
    });

    it("forbids a user from updating another user's reservation", async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      await server()
        .patch(`/reservations/${reservation.id}`)
        .set(authHeader(secondUser))
        .send({ checkOut: '2031-01-13' })
        .expect(403);
    });

    it('rejects a non-pending reservation', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      await reservationRepository.update(reservation.id, {
        reservationStatus: ReservationStatus.CONFIRMED,
      });

      await server()
        .patch(`/reservations/${reservation.id}`)
        .set(authHeader(user))
        .send({ checkOut: '2031-01-13' })
        .expect(403);
    });

    it('rejects overlapping dates on update', async () => {
      const room = await createRoom();
      await createReservation(room.id, user.id, user, {
        checkIn: '2031-01-10',
        checkOut: '2031-01-12',
      });
      const second = await createReservation(room.id, user.id, user, {
        checkIn: '2031-01-15',
        checkOut: '2031-01-17',
      });

      await server()
        .patch(`/reservations/${second.id}`)
        .set(authHeader(user))
        .send({ checkIn: '2031-01-11', checkOut: '2031-01-13' })
        .expect(409);
    });

    it.each([
      ['an invalid date', { checkIn: 'not-a-date' }],
      ['a check-out before the check-in', { checkOut: '2031-01-09' }],
      ['a null date', { checkIn: null }],
      ['unknown fields', { guests: 2 }],
    ])('rejects %s on update', async (_label, overrides) => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      await server()
        .patch(`/reservations/${reservation.id}`)
        .set(authHeader(user))
        .send(overrides)
        .expect(400);
    });

    it('rejects a missing user on update', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      await server()
        .patch(`/reservations/${reservation.id}`)
        .set(authHeader(admin))
        .send({ userId: missingId })
        .expect(404);
    });

    it('rejects a missing room on update', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      await server()
        .patch(`/reservations/${reservation.id}`)
        .set(authHeader(admin))
        .send({ roomId: missingId })
        .expect(404);
    });

    it('returns 404 for a missing reservation', async () => {
      await server()
        .patch(`/reservations/${missingId}`)
        .set(authHeader(admin))
        .send({ checkOut: '2031-01-13' })
        .expect(404);
    });

    it('returns 400 for a non-numeric id', async () => {
      await server()
        .patch('/reservations/abc')
        .set(authHeader(admin))
        .send({ checkOut: '2031-01-13' })
        .expect(400);
    });
  });

  describe('delete', () => {
    it('allows an admin to delete a reservation', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      const response = await server()
        .delete(`/reservations/${reservation.id}`)
        .set(authHeader(admin))
        .expect(200);

      expect(response.body).toEqual({
        message: `Reservation with ID ${reservation.id} successfully deleted`,
      });

      await server()
        .get(`/reservations/${reservation.id}`)
        .set(authHeader(admin))
        .expect(404);
    });

    it('forbids a user from deleting a reservation', async () => {
      const room = await createRoom();
      const reservation = await createReservation(room.id, user.id, user);

      await server()
        .delete(`/reservations/${reservation.id}`)
        .set(authHeader(user))
        .expect(403);

      await server()
        .delete(`/reservations/${reservation.id}`)
        .set(authHeader(secondUser))
        .expect(403);
    });

    it('returns 404 for a missing reservation', async () => {
      await server()
        .delete(`/reservations/${missingId}`)
        .set(authHeader(admin))
        .expect(404);
    });

    it('returns 400 for a non-numeric id', async () => {
      await server()
        .delete('/reservations/abc')
        .set(authHeader(admin))
        .expect(400);
    });
  });
});
