import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { In, Repository } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { Hotel } from '../src/hotels/entities/hotel.entity.js';
import { Payment } from '../src/payments/entities/payment.entity.js';
import { PaymentMethod } from '../src/payments/enums/payment-method.enum.js';
import { PaymentStatus } from '../src/payments/enums/payment-status.enum.js';
import { Reservation } from '../src/reservations/entities/reservation.entity.js';
import { RoomType } from '../src/room-types/entities/room-type.entity.js';
import { Room } from '../src/rooms/entities/room.entity.js';

type Auth = { Authorization: string; id: number };

const authHeader = (auth: Auth) => ({ Authorization: auth.Authorization });

describe('Payments (e2e)', () => {
  let app: INestApplication;
  let paymentRepository: Repository<Payment>;
  let reservationRepository: Repository<Reservation>;
  let roomRepository: Repository<Room>;
  let roomTypeRepository: Repository<RoomType>;
  let hotelRepository: Repository<Hotel>;

  const seed = Date.now();
  let counter = 0;
  const createdPaymentIds: number[] = [];
  const createdReservationIds: number[] = [];
  const createdRoomIds: number[] = [];
  const createdRoomTypeIds: number[] = [];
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
        name: `E2E Payment Hotel ${next()}`,
        country: 'LV',
        city: 'Riga',
        address: 'Brivibas iela 1',
        email: `e2e-payment-${seed}-${next()}@example.com`,
        phoneNumber: `+37129${digits}`,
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

  const setupReservation = async (
    ownerId: number = user.id,
    auth: Auth = user,
  ) => {
    const room = await createRoom();

    const response = await server()
      .post('/reservations')
      .set(authHeader(auth))
      .send({
        checkIn: '2031-05-10',
        checkOut: '2031-05-12',
        userId: ownerId,
        roomId: room.id,
        hotelServiceIds: [],
      })
      .expect(201);

    createdReservationIds.push(Number(response.body.id));

    return response.body;
  };

  const createPayment = async (
    reservationId: number,
    auth: Auth = user,
    overrides: Record<string, unknown> = {},
  ) => {
    const response = await server()
      .post('/payments')
      .set(authHeader(auth))
      .send({
        paymentMethod: PaymentMethod.CREDIT_CARD,
        reservationId,
        ...overrides,
      })
      .expect(201);

    createdPaymentIds.push(Number(response.body.id));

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

    paymentRepository = moduleRef.get(getRepositoryToken(Payment));
    reservationRepository = moduleRef.get(getRepositoryToken(Reservation));
    roomRepository = moduleRef.get(getRepositoryToken(Room));
    roomTypeRepository = moduleRef.get(getRepositoryToken(RoomType));
    hotelRepository = moduleRef.get(getRepositoryToken(Hotel));

    admin = await login(
      process.env.TEST_ADMIN_EMAIL,
      process.env.TEST_ADMIN_PASSWORD,
    );
    user = await login(
      process.env.TEST_USER_EMAIL,
      process.env.TEST_USER_PASSWORD,
    );

    const secondUserEmail = `e2e-payment-user-${seed}@example.com`;
    const secondUserPhone = `+37129${String((seed + next()) % 1000000).padStart(6, '0')}`;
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
    if (createdPaymentIds.length > 0) {
      await paymentRepository.delete({ id: In(createdPaymentIds) });
    }

    if (createdReservationIds.length > 0) {
      await reservationRepository.delete({ id: In(createdReservationIds) });
    }

    if (createdRoomIds.length > 0) {
      await roomRepository.delete({ id: In(createdRoomIds) });
    }

    if (createdRoomTypeIds.length > 0) {
      await roomTypeRepository.delete({ id: In(createdRoomTypeIds) });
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
      ['post', '/payments'],
      ['get', '/payments'],
      ['get', '/payments/1'],
      ['patch', '/payments/1'],
      ['delete', '/payments/1'],
    ] as const)('%s %s returns 401', async (method, url) => {
      await server()[method](url).expect(401);
    });

    it('rejects a malformed token', async () => {
      await server()
        .get('/payments/1')
        .set('Authorization', 'Bearer not-a-token')
        .expect(401);
    });
  });

  describe('create', () => {
    it("creates a payment for the owner's reservation", async () => {
      const reservation = await setupReservation();

      const response = await server()
        .post('/payments')
        .set(authHeader(user))
        .send({
          paymentMethod: PaymentMethod.CREDIT_CARD,
          reservationId: reservation.id,
        })
        .expect(201);

      createdPaymentIds.push(Number(response.body.id));

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        paymentStatus: PaymentStatus.PENDING,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        reservation: expect.objectContaining({ id: reservation.id }),
      });
      expect(Number(response.body.amount)).toBe(Number(reservation.totalPrice));
    });

    it("allows an admin to create a payment for another user's reservation", async () => {
      const reservation = await setupReservation();

      const response = await server()
        .post('/payments')
        .set(authHeader(admin))
        .send({
          paymentMethod: PaymentMethod.CASH,
          reservationId: reservation.id,
        })
        .expect(201);

      createdPaymentIds.push(Number(response.body.id));

      expect(response.body.paymentMethod).toBe(PaymentMethod.CASH);
    });

    it("forbids a user from paying for another user's reservation", async () => {
      const reservation = await setupReservation();

      await server()
        .post('/payments')
        .set(authHeader(secondUser))
        .send({
          paymentMethod: PaymentMethod.CREDIT_CARD,
          reservationId: reservation.id,
        })
        .expect(403);
    });

    it('rejects a missing reservation', async () => {
      await server()
        .post('/payments')
        .set(authHeader(user))
        .send({
          paymentMethod: PaymentMethod.CREDIT_CARD,
          reservationId: missingId,
        })
        .expect(404);
    });

    it('rejects an invalid payment method', async () => {
      const reservation = await setupReservation();

      await server()
        .post('/payments')
        .set(authHeader(user))
        .send({ paymentMethod: 'BITCOIN', reservationId: reservation.id })
        .expect(400);
    });

    it.each([
      ['a missing payment method', { paymentMethod: undefined }],
      ['a missing reservation id', { reservationId: undefined }],
      ['a non-numeric reservation id', { reservationId: '1' }],
      ['unknown fields', { amount: 1 }],
    ])('rejects %s', async (_label, overrides) => {
      const reservation = await setupReservation();

      await server()
        .post('/payments')
        .set(authHeader(user))
        .send({
          paymentMethod: PaymentMethod.CREDIT_CARD,
          reservationId: reservation.id,
          ...overrides,
        })
        .expect(400);
    });

    it('rejects a duplicate payment for the same reservation', async () => {
      const reservation = await setupReservation();
      await createPayment(reservation.id);

      await server()
        .post('/payments')
        .set(authHeader(user))
        .send({
          paymentMethod: PaymentMethod.CASH,
          reservationId: reservation.id,
        })
        .expect(409);
    });
  });

  describe('findAll', () => {
    it('returns every payment to an admin', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      const response = await server()
        .get('/payments')
        .set(authHeader(admin))
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: payment.id })]),
      );
    });

    it('forbids a regular user from listing all payments', async () => {
      await server().get('/payments').set(authHeader(user)).expect(403);
    });
  });

  describe('findOne', () => {
    it('returns a payment to its owner', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      const response = await server()
        .get(`/payments/${payment.id}`)
        .set(authHeader(user))
        .expect(200);

      expect(response.body).toMatchObject({
        id: payment.id,
        paymentStatus: PaymentStatus.PENDING,
      });
    });

    it('returns any payment to an admin', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      const response = await server()
        .get(`/payments/${payment.id}`)
        .set(authHeader(admin))
        .expect(200);

      expect(response.body).toMatchObject({ id: payment.id });
    });

    it("forbids a user from reading another user's payment", async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      await server()
        .get(`/payments/${payment.id}`)
        .set(authHeader(secondUser))
        .expect(403);
    });

    it('returns 404 for a missing payment', async () => {
      await server()
        .get(`/payments/${missingId}`)
        .set(authHeader(user))
        .expect(404);
    });

    it('returns 400 for a non-numeric id', async () => {
      await server().get('/payments/abc').set(authHeader(user)).expect(400);
    });
  });

  describe('update', () => {
    it('allows an admin to update the method and status', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      const response = await server()
        .patch(`/payments/${payment.id}`)
        .set(authHeader(admin))
        .send({
          paymentMethod: PaymentMethod.CASH,
          paymentStatus: PaymentStatus.COMPLETED,
        })
        .expect(200);

      expect(response.body).toMatchObject({
        id: payment.id,
        paymentMethod: PaymentMethod.CASH,
        paymentStatus: PaymentStatus.COMPLETED,
      });
      expect(Number(response.body.amount)).toBe(Number(reservation.totalPrice));
    });

    it('allows updating only the status', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      const response = await server()
        .patch(`/payments/${payment.id}`)
        .set(authHeader(admin))
        .send({ paymentStatus: PaymentStatus.FAILED })
        .expect(200);

      expect(response.body).toMatchObject({
        id: payment.id,
        paymentMethod: payment.paymentMethod,
        paymentStatus: PaymentStatus.FAILED,
      });
    });

    it('allows updating only the method', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      const response = await server()
        .patch(`/payments/${payment.id}`)
        .set(authHeader(admin))
        .send({ paymentMethod: PaymentMethod.BANK_TRANSFER })
        .expect(200);

      expect(response.body).toMatchObject({
        id: payment.id,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        paymentStatus: payment.paymentStatus,
      });
    });

    it('recalculates the amount from the reservation when updated', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      await server()
        .patch(`/reservations/${reservation.id}`)
        .set(authHeader(admin))
        .send({ checkOut: '2031-05-13' })
        .expect(200);

      const response = await server()
        .patch(`/payments/${payment.id}`)
        .set(authHeader(admin))
        .send({ paymentMethod: PaymentMethod.CASH })
        .expect(200);

      expect(Number(response.body.amount)).toBe(360);
    });

    it('forbids a regular user from updating a payment', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      await server()
        .patch(`/payments/${payment.id}`)
        .set(authHeader(user))
        .send({ paymentStatus: PaymentStatus.COMPLETED })
        .expect(403);
    });

    it.each([
      ['an invalid payment method', { paymentMethod: 'BITCOIN' }],
      ['an invalid payment status', { paymentStatus: 'UNKNOWN' }],
      ['a null payment status', { paymentStatus: null }],
      ['unknown fields', { amount: 1 }],
    ])('rejects %s on update', async (_label, overrides) => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      await server()
        .patch(`/payments/${payment.id}`)
        .set(authHeader(admin))
        .send(overrides)
        .expect(400);
    });

    it('returns 404 for a missing payment', async () => {
      await server()
        .patch(`/payments/${missingId}`)
        .set(authHeader(admin))
        .send({ paymentStatus: PaymentStatus.COMPLETED })
        .expect(404);
    });

    it('returns 400 for a non-numeric id', async () => {
      await server()
        .patch('/payments/abc')
        .set(authHeader(admin))
        .send({ paymentStatus: PaymentStatus.COMPLETED })
        .expect(400);
    });
  });

  describe('delete', () => {
    it('allows an admin to delete a payment', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      const response = await server()
        .delete(`/payments/${payment.id}`)
        .set(authHeader(admin))
        .expect(200);

      expect(response.body).toEqual({
        message: `Payment with ID ${payment.id} successfully deleted`,
      });

      await server()
        .get(`/payments/${payment.id}`)
        .set(authHeader(admin))
        .expect(404);
    });

    it('forbids a regular user from deleting a payment', async () => {
      const reservation = await setupReservation();
      const payment = await createPayment(reservation.id);

      await server()
        .delete(`/payments/${payment.id}`)
        .set(authHeader(user))
        .expect(403);
    });

    it('returns 404 for a missing payment', async () => {
      await server()
        .delete(`/payments/${missingId}`)
        .set(authHeader(admin))
        .expect(404);
    });

    it('returns 400 for a non-numeric id', async () => {
      await server().delete('/payments/abc').set(authHeader(admin)).expect(400);
    });
  });
});
