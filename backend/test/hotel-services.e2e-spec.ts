import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import request from "supertest";
import { In, Repository } from "typeorm";
import { AppModule } from "../src/app.module.js";
import { Role } from "../src/auth/enums/role.enum.js";
import { HotelService } from "../src/hotel-services/entities/hotel-service.entity.js";

describe("Hotel Services (e2e)", () => {
  let app: INestApplication;
  let hotelServiceRepository: Repository<HotelService>;

  const seed = `e2e-hotel-service-${Date.now()}`;
  let counter = 0;
  const createdIds: number[] = [];
  const missingId = 999999999;

  let admin: { Authorization: string };
  let user: { Authorization: string };

  const server = () => request(app.getHttpServer());

  const buildName = () => `${seed}-${(counter += 1)}`;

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

  const createHotelService = async (
    name = buildName(),
    price = 50,
  ) => {
    const response = await server()
      .post("/hotel-services")
      .set(admin)
      .send({ name, price })
      .expect(201);

    createdIds.push(Number(response.body.id));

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

    hotelServiceRepository = moduleRef.get(getRepositoryToken(HotelService));

    admin = await login("ADMIN", Role.ADMIN);
    user = await login("USER", Role.USER);
  });

  afterAll(async () => {
    if (createdIds.length > 0) {
      await hotelServiceRepository.delete({ id: In(createdIds) });
    }

    await app?.close();
  });

  describe("unauthenticated", () => {
    it.each([
      ["post", "/hotel-services"],
      ["get", "/hotel-services"],
      ["get", "/hotel-services/1"],
      ["patch", "/hotel-services/1"],
      ["delete", "/hotel-services/1"],
    ] as const)("%s %s returns 401", async (method, url) => {
      await server()[method](url).expect(401);
    });

    it("rejects a malformed token", async () => {
      await server()
        .get("/hotel-services")
        .set("Authorization", "Bearer not-a-token")
        .expect(401);
    });
  });

  describe("admin", () => {
    it("creates a hotel service", async () => {
      const name = buildName();

      const response = await server()
        .post("/hotel-services")
        .set(admin)
        .send({ name, price: 25.5 })
        .expect(201);

      createdIds.push(Number(response.body.id));

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        name,
      });
      expect(Number(response.body.price)).toBe(25.5);
    });

    it("lists hotel services", async () => {
      const hotelService = await createHotelService();

      const response = await server()
        .get("/hotel-services")
        .set(admin)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: hotelService.id,
            name: hotelService.name,
          }),
        ]),
      );
    });

    it("gets a hotel service by id", async () => {
      const hotelService = await createHotelService();

      const response = await server()
        .get(`/hotel-services/${hotelService.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toMatchObject({
        id: hotelService.id,
        name: hotelService.name,
      });
      expect(Number(response.body.price)).toBe(Number(hotelService.price));
    });

    it("updates a hotel service", async () => {
      const hotelService = await createHotelService();
      const name = buildName();

      const response = await server()
        .patch(`/hotel-services/${hotelService.id}`)
        .set(admin)
        .send({ name, price: 75.5 })
        .expect(200);

      expect(response.body).toMatchObject({ id: hotelService.id, name });
      expect(Number(response.body.price)).toBe(75.5);
    });

    it("updates only the fields that were sent", async () => {
      const hotelService = await createHotelService();

      const response = await server()
        .patch(`/hotel-services/${hotelService.id}`)
        .set(admin)
        .send({ price: 10 })
        .expect(200);

      expect(response.body).toMatchObject({
        id: hotelService.id,
        name: hotelService.name,
      });
      expect(Number(response.body.price)).toBe(10);
    });

    it("deletes a hotel service", async () => {
      const hotelService = await createHotelService();

      const response = await server()
        .delete(`/hotel-services/${hotelService.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toEqual({
        message: `HotelService with ID ${hotelService.id} successfully deleted`,
      });

      await server()
        .get(`/hotel-services/${hotelService.id}`)
        .set(admin)
        .expect(404);
    });

    it("rejects an empty body on create", async () => {
      await server().post("/hotel-services").set(admin).send({}).expect(400);
    });

    it.each([
      ["an empty name", { name: "" }],
      ["a non-string name", { name: 123 }],
      ["a null name", { name: null }],
      ["a negative price", { price: -1 }],
      ["a string price", { price: "50" }],
    ])("rejects %s on create", async (_label, overrides) => {
      await server()
        .post("/hotel-services")
        .set(admin)
        .send({ name: buildName(), price: 50, ...overrides })
        .expect(400);
    });

    it("rejects unknown fields on create", async () => {
      await server()
        .post("/hotel-services")
        .set(admin)
        .send({ name: buildName(), price: 50, description: "extra" })
        .expect(400);
    });

    it("rejects null on update", async () => {
      const hotelService = await createHotelService();

      await server()
        .patch(`/hotel-services/${hotelService.id}`)
        .set(admin)
        .send({ name: null })
        .expect(400);
    });

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 404 for a missing hotel service",
      async (method) => {
        await server()[method](`/hotel-services/${missingId}`)
          .set(admin)
          .expect(404);
      },
    );

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 400 for a non-numeric id",
      async (method) => {
        await server()[method]("/hotel-services/abc").set(admin).expect(400);
      },
    );
  });

  describe("user", () => {
    it("lists hotel services", async () => {
      const hotelService = await createHotelService();

      const response = await server()
        .get("/hotel-services")
        .set(user)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: hotelService.id }),
        ]),
      );
    });

    it("gets a hotel service by id", async () => {
      const hotelService = await createHotelService();

      const response = await server()
        .get(`/hotel-services/${hotelService.id}`)
        .set(user)
        .expect(200);

      expect(response.body).toMatchObject({ id: hotelService.id });
    });

    it("gets 404 for a missing hotel service", async () => {
      await server().get(`/hotel-services/${missingId}`).set(user).expect(404);
    });

    it("cannot create a hotel service", async () => {
      await server()
        .post("/hotel-services")
        .set(user)
        .send({ name: buildName(), price: 50 })
        .expect(403);
    });

    it("cannot update a hotel service", async () => {
      const hotelService = await createHotelService();

      await server()
        .patch(`/hotel-services/${hotelService.id}`)
        .set(user)
        .send({ price: 1 })
        .expect(403);
    });

    it("cannot delete a hotel service", async () => {
      const hotelService = await createHotelService();

      await server()
        .delete(`/hotel-services/${hotelService.id}`)
        .set(user)
        .expect(403);
    });
  });
});
