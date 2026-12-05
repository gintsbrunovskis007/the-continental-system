import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import request from "supertest";
import { In, Repository } from "typeorm";
import { AppModule } from "../src/app.module.js";
import { Role } from "../src/auth/enums/role.enum.js";
import { RoomAmenity } from "../src/room-amenitys/entities/room-amenity.entity.js";
import { RoomType } from "../src/room-types/entities/room-type.entity.js";

describe("Room Types (e2e)", () => {
  let app: INestApplication;
  let roomTypeRepository: Repository<RoomType>;
  let roomAmenityRepository: Repository<RoomAmenity>;

  const seed = `e2e-room-type-${Date.now()}`;
  let counter = 0;
  const createdRoomTypeIds: number[] = [];
  const createdAmenityIds: number[] = [];
  const missingId = 999999999;

  let admin: { Authorization: string };
  let user: { Authorization: string };

  const server = () => request(app.getHttpServer());

  const buildAmenityName = () => `${seed}-${(counter += 1)}`;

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

  const createAmenity = async () => {
    const response = await server()
      .post("/room-amenitys")
      .set(admin)
      .send({ name: buildAmenityName() })
      .expect(201);

    createdAmenityIds.push(Number(response.body.id));

    return response.body;
  };

  const buildRoomType = (roomAmenityIds: number[] = []) => ({
    name: "DOUBLE",
    maxOccupancy: 2,
    basePrice: 100,
    roomAmenityIds,
  });

  const createRoomType = async (roomAmenityIds: number[] = []) => {
    const response = await server()
      .post("/room-types")
      .set(admin)
      .send(buildRoomType(roomAmenityIds))
      .expect(201);

    createdRoomTypeIds.push(Number(response.body.id));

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

    roomTypeRepository = moduleRef.get(getRepositoryToken(RoomType));
    roomAmenityRepository = moduleRef.get(getRepositoryToken(RoomAmenity));

    admin = await login("ADMIN", Role.ADMIN);
    user = await login("USER", Role.USER);
  });

  afterAll(async () => {
    if (createdRoomTypeIds.length > 0) {
      await roomTypeRepository.delete({ id: In(createdRoomTypeIds) });
    }

    if (createdAmenityIds.length > 0) {
      await roomAmenityRepository.delete({ id: In(createdAmenityIds) });
    }

    await app?.close();
  });

  describe("unauthenticated", () => {
    it.each([
      ["post", "/room-types"],
      ["get", "/room-types"],
      ["get", "/room-types/1"],
      ["patch", "/room-types/1"],
      ["delete", "/room-types/1"],
    ] as const)("%s %s returns 401", async (method, url) => {
      await server()[method](url).expect(401);
    });

    it("rejects a malformed token", async () => {
      await server()
        .get("/room-types")
        .set("Authorization", "Bearer not-a-token")
        .expect(401);
    });
  });

  describe("admin", () => {
    it("creates a room type with amenities", async () => {
      const amenity = await createAmenity();

      const response = await server()
        .post("/room-types")
        .set(admin)
        .send(buildRoomType([amenity.id]))
        .expect(201);

      createdRoomTypeIds.push(Number(response.body.id));

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        name: "DOUBLE",
        max_occupancy: 2,
      });
      expect(Number(response.body.base_price)).toBe(100);
      expect(response.body.roomAmenitys).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: amenity.id, name: amenity.name }),
        ]),
      );
    });

    it("creates a room type without amenities", async () => {
      const response = await server()
        .post("/room-types")
        .set(admin)
        .send({ ...buildRoomType([]), name: "SINGLE" })
        .expect(201);

      createdRoomTypeIds.push(Number(response.body.id));

      expect(response.body.roomAmenitys).toEqual([]);
    });

    it("lists room types with their amenities", async () => {
      const amenity = await createAmenity();
      const roomType = await createRoomType([amenity.id]);

      const response = await server()
        .get("/room-types")
        .set(admin)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: roomType.id,
            roomAmenitys: expect.arrayContaining([
              expect.objectContaining({ id: amenity.id }),
            ]),
          }),
        ]),
      );
    });

    it("gets a room type by id", async () => {
      const amenity = await createAmenity();
      const roomType = await createRoomType([amenity.id]);

      const response = await server()
        .get(`/room-types/${roomType.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toMatchObject({
        id: roomType.id,
        name: roomType.name,
        max_occupancy: roomType.max_occupancy,
      });
      expect(Number(response.body.base_price)).toBe(
        Number(roomType.base_price),
      );
      expect(response.body.roomAmenitys).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: amenity.id })]),
      );
    });

    it("updates fields and replaces its amenities", async () => {
      const firstAmenity = await createAmenity();
      const secondAmenity = await createAmenity();
      const roomType = await createRoomType([firstAmenity.id]);

      const response = await server()
        .patch(`/room-types/${roomType.id}`)
        .set(admin)
        .send({
          name: "SUITE",
          maxOccupancy: 4,
          basePrice: 250.5,
          roomAmenityIds: [secondAmenity.id],
        })
        .expect(200);

      expect(response.body).toMatchObject({
        id: roomType.id,
        name: "SUITE",
        max_occupancy: 4,
      });
      expect(Number(response.body.base_price)).toBe(250.5);
      expect(response.body.roomAmenitys).toEqual([
        expect.objectContaining({ id: secondAmenity.id }),
      ]);
    });

    it("updates only the fields that were sent", async () => {
      const roomType = await createRoomType();

      const response = await server()
        .patch(`/room-types/${roomType.id}`)
        .set(admin)
        .send({ maxOccupancy: 3 })
        .expect(200);

      expect(response.body).toMatchObject({
        id: roomType.id,
        name: roomType.name,
        max_occupancy: 3,
      });
      expect(Number(response.body.base_price)).toBe(
        Number(roomType.base_price),
      );
    });

    it("deletes a room type", async () => {
      const amenity = await createAmenity();
      const roomType = await createRoomType([amenity.id]);

      const response = await server()
        .delete(`/room-types/${roomType.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toEqual({
        message: `RoomType with ID ${roomType.id} successfully deleted`,
      });

      await server().get(`/room-types/${roomType.id}`).set(admin).expect(404);
    });

    it("rejects an empty body on create", async () => {
      await server().post("/room-types").set(admin).send({}).expect(400);
    });

    it.each([
      ["an invalid name", { name: "INVALID" }],
      ["a zero occupancy", { maxOccupancy: 0 }],
      ["a fractional occupancy", { maxOccupancy: 1.5 }],
      ["a string occupancy", { maxOccupancy: "2" }],
      ["a negative base price", { basePrice: -1 }],
      ["a string base price", { basePrice: "100" }],
      ["a non-array amenity list", { roomAmenityIds: "not-an-array" }],
      ["a fractional amenity id", { roomAmenityIds: [1.5] }],
    ])("rejects %s on create", async (_label, overrides) => {
      await server()
        .post("/room-types")
        .set(admin)
        .send({ ...buildRoomType(), ...overrides })
        .expect(400);
    });

    it("rejects unknown fields on create", async () => {
      await server()
        .post("/room-types")
        .set(admin)
        .send({ ...buildRoomType(), description: "extra" })
        .expect(400);
    });

    it("returns 404 when creating with a missing amenity", async () => {
      await server()
        .post("/room-types")
        .set(admin)
        .send(buildRoomType([missingId]))
        .expect(404);
    });

    it("returns 404 when updating with a missing amenity", async () => {
      const roomType = await createRoomType();

      await server()
        .patch(`/room-types/${roomType.id}`)
        .set(admin)
        .send({ roomAmenityIds: [missingId] })
        .expect(404);
    });

    it("rejects null on update", async () => {
      const roomType = await createRoomType();

      await server()
        .patch(`/room-types/${roomType.id}`)
        .set(admin)
        .send({ name: null })
        .expect(400);
    });

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 404 for a missing room type",
      async (method) => {
        await server()[method](`/room-types/${missingId}`)
          .set(admin)
          .expect(404);
      },
    );

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 400 for a non-numeric id",
      async (method) => {
        await server()[method]("/room-types/abc").set(admin).expect(400);
      },
    );
  });

  describe("user", () => {
    it("lists room types", async () => {
      const roomType = await createRoomType();

      const response = await server()
        .get("/room-types")
        .set(user)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: roomType.id })]),
      );
    });

    it("gets a room type by id", async () => {
      const roomType = await createRoomType();

      const response = await server()
        .get(`/room-types/${roomType.id}`)
        .set(user)
        .expect(200);

      expect(response.body).toMatchObject({ id: roomType.id });
    });

    it("gets 404 for a missing room type", async () => {
      await server().get(`/room-types/${missingId}`).set(user).expect(404);
    });

    it("cannot create a room type", async () => {
      await server()
        .post("/room-types")
        .set(user)
        .send(buildRoomType())
        .expect(403);
    });

    it("cannot update a room type", async () => {
      const roomType = await createRoomType();

      await server()
        .patch(`/room-types/${roomType.id}`)
        .set(user)
        .send({ maxOccupancy: 5 })
        .expect(403);
    });

    it("cannot delete a room type", async () => {
      const roomType = await createRoomType();

      await server().delete(`/room-types/${roomType.id}`).set(user).expect(403);
    });
  });
});
