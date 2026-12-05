import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import request from "supertest";
import { In, Repository } from "typeorm";
import { AppModule } from "../src/app.module.js";
import { Role } from "../src/auth/enums/role.enum.js";
import { Hotel } from "../src/hotels/entities/hotel.entity.js";
import { RoomAmenity } from "../src/room-amenitys/entities/room-amenity.entity.js";
import { RoomType } from "../src/room-types/entities/room-type.entity.js";
import { RoomView } from "../src/room-views/entities/room-view.entity.js";
import { Room } from "../src/rooms/entities/room.entity.js";

describe("Rooms (e2e)", () => {
  let app: INestApplication;
  let roomRepository: Repository<Room>;
  let hotelRepository: Repository<Hotel>;
  let roomTypeRepository: Repository<RoomType>;
  let roomViewRepository: Repository<RoomView>;
  let roomAmenityRepository: Repository<RoomAmenity>;

  const seed = Date.now();
  let counter = 0;
  const createdRoomIds: number[] = [];
  const createdHotelIds: number[] = [];
  const createdRoomTypeIds: number[] = [];
  const createdRoomViewIds: number[] = [];
  const createdAmenityIds: number[] = [];
  const missingId = 999999999;

  let admin: { Authorization: string };
  let user: { Authorization: string };

  const server = () => request(app.getHttpServer());

  const next = () => (counter += 1);

  const login = async (account: "ADMIN" | "USER", role: Role) => {
    const response = await server()
      .post("/auth/login")
      .send({
        email: process.env[`TEST_${account}_EMAIL`],
        password: process.env[`TEST_${account}_PASSWORD`],
      })
      .expect(200);

    expect(response.body.user.role).toBe(role);

    return { Authorization: `Bearer ${response.body.access_token}` };
  };

  const createHotel = async () => {
    const digits = String((seed + next()) % 1000000).padStart(6, "0");

    const response = await server()
      .post("/hotels")
      .set(admin)
      .send({
        name: `E2E Room Hotel ${next()}`,
        country: "LV",
        city: "Riga",
        address: "Brivibas iela 1",
        email: `e2e-room-${seed}-${next()}@example.com`,
        phoneNumber: `+37126${digits}`,
      })
      .expect(201);

    createdHotelIds.push(Number(response.body.id));

    return response.body;
  };

  const createAmenity = async () => {
    const response = await server()
      .post("/room-amenitys")
      .set(admin)
      .send({ name: `e2e-room-amenity-${seed}-${next()}` })
      .expect(201);

    createdAmenityIds.push(Number(response.body.id));

    return response.body;
  };

  const createRoomType = async (roomAmenityIds: number[] = []) => {
    const response = await server()
      .post("/room-types")
      .set(admin)
      .send({
        name: "DOUBLE",
        maxOccupancy: 2,
        basePrice: 100,
        roomAmenityIds,
      })
      .expect(201);

    createdRoomTypeIds.push(Number(response.body.id));

    return response.body;
  };

  const createRoomView = async () => {
    const response = await server()
      .post("/room-views")
      .set(admin)
      .send({ name: `e2e-room-view-${seed}-${next()}` })
      .expect(201);

    createdRoomViewIds.push(Number(response.body.id));

    return response.body;
  };

  const setupPrerequisites = async () => {
    const hotel = await createHotel();
    const amenity = await createAmenity();
    const roomType = await createRoomType([amenity.id]);
    const roomView = await createRoomView();

    return {
      hotelId: Number(hotel.id),
      roomTypeId: Number(roomType.id),
      roomViewIds: [Number(roomView.id)],
      roomViewId: Number(roomView.id),
    };
  };

  const roomPayload = (
    prerequisites: {
      hotelId: number;
      roomTypeId: number;
      roomViewIds: number[];
    },
    overrides: Record<string, unknown> = {},
  ) => ({
    hotelId: prerequisites.hotelId,
    number: next(),
    roomTypeId: prerequisites.roomTypeId,
    priceAdjustment: 20,
    isAvailable: true,
    roomViewIds: prerequisites.roomViewIds,
    ...overrides,
  });

  const createRoom = async (
    prerequisites: {
      hotelId: number;
      roomTypeId: number;
      roomViewIds: number[];
    },
    overrides: Record<string, unknown> = {},
  ) => {
    const response = await server()
      .post("/rooms")
      .set(admin)
      .send(roomPayload(prerequisites, overrides))
      .expect(201);

    createdRoomIds.push(Number(response.body.id));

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
        "Set TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD, TEST_USER_EMAIL and TEST_USER_PASSWORD.",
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

    roomRepository = moduleRef.get(getRepositoryToken(Room));
    hotelRepository = moduleRef.get(getRepositoryToken(Hotel));
    roomTypeRepository = moduleRef.get(getRepositoryToken(RoomType));
    roomViewRepository = moduleRef.get(getRepositoryToken(RoomView));
    roomAmenityRepository = moduleRef.get(getRepositoryToken(RoomAmenity));

    admin = await login("ADMIN", Role.ADMIN);
    user = await login("USER", Role.USER);
  });

  afterAll(async () => {
    if (createdRoomIds.length > 0) {
      await roomRepository.delete({ id: In(createdRoomIds) });
    }

    if (createdRoomTypeIds.length > 0) {
      await roomTypeRepository.delete({ id: In(createdRoomTypeIds) });
    }

    if (createdRoomViewIds.length > 0) {
      await roomViewRepository.delete({ id: In(createdRoomViewIds) });
    }

    if (createdAmenityIds.length > 0) {
      await roomAmenityRepository.delete({ id: In(createdAmenityIds) });
    }

    if (createdHotelIds.length > 0) {
      await hotelRepository.delete({ id: In(createdHotelIds) });
    }

    await app?.close();
  });

  describe("unauthenticated", () => {
    it.each([
      ["post", "/rooms"],
      ["get", "/rooms"],
      ["get", "/rooms/1"],
      ["patch", "/rooms/1"],
      ["delete", "/rooms/1"],
    ] as const)("%s %s returns 401", async (method, url) => {
      await server()[method](url).expect(401);
    });

    it("rejects a malformed token", async () => {
      await server()
        .get("/rooms")
        .set("Authorization", "Bearer not-a-token")
        .expect(401);
    });
  });

  describe("admin", () => {
    it("creates a room with its relationships", async () => {
      const prerequisites = await setupPrerequisites();

      const response = await server()
        .post("/rooms")
        .set(admin)
        .send(
          roomPayload(prerequisites, {
            number: 101,
            priceAdjustment: 15.5,
            isAvailable: false,
          }),
        )
        .expect(201);

      createdRoomIds.push(Number(response.body.id));

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        number: 101,
        is_available: false,
        hotel: expect.objectContaining({ id: prerequisites.hotelId }),
        roomType: expect.objectContaining({ id: prerequisites.roomTypeId }),
      });
      expect(Number(response.body.price_adjustment)).toBe(15.5);
      expect(response.body.roomViews).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: prerequisites.roomViewId }),
        ]),
      );
    });

    it("creates a room without views", async () => {
      const prerequisites = await setupPrerequisites();

      const response = await server()
        .post("/rooms")
        .set(admin)
        .send(roomPayload(prerequisites, { roomViewIds: [] }))
        .expect(201);

      createdRoomIds.push(Number(response.body.id));

      expect(response.body.roomViews).toEqual([]);
    });

    it("lists rooms with their relationships", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      const response = await server().get("/rooms").set(admin).expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: room.id,
            hotel: expect.objectContaining({ id: prerequisites.hotelId }),
            roomType: expect.objectContaining({
              id: prerequisites.roomTypeId,
            }),
            roomViews: expect.arrayContaining([
              expect.objectContaining({ id: prerequisites.roomViewId }),
            ]),
          }),
        ]),
      );
    });

    it("gets a room by id", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      const response = await server()
        .get(`/rooms/${room.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toMatchObject({
        id: room.id,
        number: room.number,
        hotel: expect.objectContaining({ id: prerequisites.hotelId }),
        roomType: expect.objectContaining({ id: prerequisites.roomTypeId }),
      });
    });

    it("updates scalar fields", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      const response = await server()
        .patch(`/rooms/${room.id}`)
        .set(admin)
        .send({ number: 202, priceAdjustment: 30, isAvailable: false })
        .expect(200);

      expect(response.body).toMatchObject({
        id: room.id,
        number: 202,
        is_available: false,
      });
      expect(Number(response.body.price_adjustment)).toBe(30);
    });

    it("updates its relationships", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      const secondHotel = await createHotel();
      const secondRoomType = await createRoomType();
      const secondView = await createRoomView();

      const response = await server()
        .patch(`/rooms/${room.id}`)
        .set(admin)
        .send({
          hotelId: secondHotel.id,
          roomTypeId: secondRoomType.id,
          roomViewIds: [secondView.id],
        })
        .expect(200);

      expect(response.body).toMatchObject({
        id: room.id,
        hotel: expect.objectContaining({ id: secondHotel.id }),
        roomType: expect.objectContaining({ id: secondRoomType.id }),
      });
      expect(response.body.roomViews).toEqual([
        expect.objectContaining({ id: secondView.id }),
      ]);
    });

    it("deletes a room", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      const response = await server()
        .delete(`/rooms/${room.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toEqual({
        message: `Room with ID ${room.id} successfully deleted`,
      });

      await server().get(`/rooms/${room.id}`).set(admin).expect(404);
    });

    it("rejects an empty body on create", async () => {
      await server().post("/rooms").set(admin).send({}).expect(400);
    });

    it.each([
      ["a string hotel id", { hotelId: "1" }],
      ["a fractional room number", { number: 1.5 }],
      ["a string room type id", { roomTypeId: "1" }],
      ["a string price adjustment", { priceAdjustment: "20" }],
      ["a non-boolean availability", { isAvailable: "true" }],
      ["a non-array view list", { roomViewIds: "not-an-array" }],
      ["a fractional view id", { roomViewIds: [1.5] }],
    ])("rejects %s on create", async (_label, overrides) => {
      const prerequisites = await setupPrerequisites();

      await server()
        .post("/rooms")
        .set(admin)
        .send(roomPayload(prerequisites, overrides))
        .expect(400);
    });

    it("rejects unknown fields on create", async () => {
      const prerequisites = await setupPrerequisites();

      await server()
        .post("/rooms")
        .set(admin)
        .send(roomPayload(prerequisites, { description: "extra" }))
        .expect(400);
    });

    it("returns 404 when creating with a missing hotel", async () => {
      const prerequisites = await setupPrerequisites();

      await server()
        .post("/rooms")
        .set(admin)
        .send(roomPayload(prerequisites, { hotelId: missingId }))
        .expect(404);
    });

    it("returns 404 when creating with a missing room type", async () => {
      const prerequisites = await setupPrerequisites();

      await server()
        .post("/rooms")
        .set(admin)
        .send(roomPayload(prerequisites, { roomTypeId: missingId }))
        .expect(404);
    });

    it("returns 404 when creating with a missing room view", async () => {
      const prerequisites = await setupPrerequisites();

      await server()
        .post("/rooms")
        .set(admin)
        .send(roomPayload(prerequisites, { roomViewIds: [missingId] }))
        .expect(404);
    });

    it("returns 404 when updating with missing relationships", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      await server()
        .patch(`/rooms/${room.id}`)
        .set(admin)
        .send({ hotelId: missingId })
        .expect(404);

      await server()
        .patch(`/rooms/${room.id}`)
        .set(admin)
        .send({ roomTypeId: missingId })
        .expect(404);

      await server()
        .patch(`/rooms/${room.id}`)
        .set(admin)
        .send({ roomViewIds: [missingId] })
        .expect(404);
    });

    it("rejects null on update", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      await server()
        .patch(`/rooms/${room.id}`)
        .set(admin)
        .send({ number: null })
        .expect(400);
    });

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 404 for a missing room",
      async (method) => {
        await server()[method](`/rooms/${missingId}`).set(admin).expect(404);
      },
    );

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 400 for a non-numeric id",
      async (method) => {
        await server()[method]("/rooms/abc").set(admin).expect(400);
      },
    );
  });

  describe("user", () => {
    it("lists rooms", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      const response = await server().get("/rooms").set(user).expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: room.id })]),
      );
    });

    it("gets a room by id", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      const response = await server()
        .get(`/rooms/${room.id}`)
        .set(user)
        .expect(200);

      expect(response.body).toMatchObject({ id: room.id });
    });

    it("gets 404 for a missing room", async () => {
      await server().get(`/rooms/${missingId}`).set(user).expect(404);
    });

    it("cannot create a room", async () => {
      const prerequisites = await setupPrerequisites();

      await server()
        .post("/rooms")
        .set(user)
        .send(roomPayload(prerequisites))
        .expect(403);
    });

    it("cannot update a room", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      await server()
        .patch(`/rooms/${room.id}`)
        .set(user)
        .send({ number: 999 })
        .expect(403);
    });

    it("cannot delete a room", async () => {
      const prerequisites = await setupPrerequisites();
      const room = await createRoom(prerequisites);

      await server().delete(`/rooms/${room.id}`).set(user).expect(403);
    });
  });
});
