import { INestApplication, ValidationPipe } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Test } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import request from "supertest";
import { Like, Repository } from "typeorm";
import { AppModule } from "../src/app.module.js";
import { Role } from "../src/auth/enums/role.enum.js";
import { Hotel } from "../src/hotels/entities/hotel.entity.js";

describe("Hotels (e2e)", () => {
  let app: INestApplication;
  let hotelRepository: Repository<Hotel>;

  const seed = Date.now();
  let counter = 0;
  const missingId = 999999999;

  let jwtService: JwtService;
  let admin: { Authorization: string };
  let user: { Authorization: string };

  const adminPayload = { sub: 1, email: "admin@example.com", role: Role.ADMIN };

  const server = () => request(app.getHttpServer());

  const buildHotel = () => {
    counter += 1;
    const digits = String((seed + counter) % 1000000).padStart(6, "0");

    return {
      name: `E2E Hotel ${counter}`,
      country: "LV",
      city: "Riga",
      address: "Brivibas iela 1",
      email: `e2e-${seed}-${counter}@example.com`,
      phoneNumber: `+37126${digits}`,
    };
  };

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
    const response = await server()
      .post("/hotels")
      .set(admin)
      .send(buildHotel())
      .expect(201);

    return response.body;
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
    jwtService = moduleRef.get(JwtService, { strict: false });

    admin = await login("ADMIN", Role.ADMIN);
    user = await login("USER", Role.USER);
  });

  afterAll(async () => {
    await hotelRepository?.delete({ email: Like(`e2e-${seed}-%`) });
    await app?.close();
  });

  describe("unauthenticated", () => {
    it.each([
      ["post", "/hotels"],
      ["get", "/hotels"],
      ["get", "/hotels/1"],
      ["patch", "/hotels/1"],
      ["delete", "/hotels/1"],
    ] as const)("%s %s returns 401", async (method, url) => {
      await server()[method](url).expect(401);
    });

    it("rejects a malformed token", async () => {
      await server()
        .get("/hotels")
        .set("Authorization", "Bearer not-a-token")
        .expect(401);
    });

    it("rejects a token signed with another secret", async () => {
      const token = await jwtService.signAsync(adminPayload, {
        secret: "wrong-secret",
      });

      await server()
        .get("/hotels")
        .set("Authorization", `Bearer ${token}`)
        .expect(401);
    });

    it("rejects an expired token", async () => {
      const token = await jwtService.signAsync(adminPayload, {
        expiresIn: -10,
      });

      await server()
        .get("/hotels")
        .set("Authorization", `Bearer ${token}`)
        .expect(401);
    });
  });

  describe("admin", () => {
    it("creates a hotel", async () => {
      const dto = buildHotel();

      const response = await server()
        .post("/hotels")
        .set(admin)
        .send(dto)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        name: dto.name,
        country: dto.country,
        city: dto.city,
        address: dto.address,
        email: dto.email,
        phone_number: dto.phoneNumber,
      });
    });

    it("gets all hotels", async () => {
      const hotel = await createHotel();

      const response = await server().get("/hotels").set(admin).expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: hotel.id })]),
      );
    });

    it("gets one hotel", async () => {
      const hotel = await createHotel();

      const response = await server()
        .get(`/hotels/${hotel.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toMatchObject(hotel);
    });

    it("updates only the fields that were sent", async () => {
      const hotel = await createHotel();

      const response = await server()
        .patch(`/hotels/${hotel.id}`)
        .set(admin)
        .send({ name: "Updated Name", city: "Jurmala" })
        .expect(200);

      expect(response.body).toMatchObject({
        id: hotel.id,
        name: "Updated Name",
        city: "Jurmala",
        email: hotel.email,
        phone_number: hotel.phone_number,
      });
    });

    it("deletes a hotel", async () => {
      const hotel = await createHotel();

      const response = await server()
        .delete(`/hotels/${hotel.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toEqual({
        message: `Hotel with ID ${hotel.id} successfully deleted`,
      });

      await server().get(`/hotels/${hotel.id}`).set(admin).expect(404);
    });

    it("rejects an empty body", async () => {
      await server().post("/hotels").set(admin).send({}).expect(400);
    });

    it.each([
      ["name", "a".repeat(101)],
      ["country", "Latvia"],
      ["email", "not-an-email"],
      ["phoneNumber", "123"],
    ])("rejects an invalid %s", async (field, value) => {
      await server()
        .post("/hotels")
        .set(admin)
        .send({ ...buildHotel(), [field]: value })
        .expect(400);
    });

    it("rejects null on update", async () => {
      const hotel = await createHotel();

      await server()
        .patch(`/hotels/${hotel.id}`)
        .set(admin)
        .send({ name: null })
        .expect(400);
    });

    it("rejects a duplicate email on create", async () => {
      const hotel = await createHotel();

      await server()
        .post("/hotels")
        .set(admin)
        .send({ ...buildHotel(), email: hotel.email })
        .expect(409);
    });

    it("rejects a duplicate phone number on update", async () => {
      const first = await createHotel();
      const second = await createHotel();

      await server()
        .patch(`/hotels/${second.id}`)
        .set(admin)
        .send({ phoneNumber: first.phone_number })
        .expect(409);
    });

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 404 for a missing hotel",
      async (method) => {
        await server()[method](`/hotels/${missingId}`).set(admin).expect(404);
      },
    );

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 400 for a non-numeric id",
      async (method) => {
        await server()[method]("/hotels/abc").set(admin).expect(400);
      },
    );
  });

  describe("user", () => {
    it("gets all hotels", async () => {
      const hotel = await createHotel();

      const response = await server().get("/hotels").set(user).expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: hotel.id })]),
      );
    });

    it("gets one hotel", async () => {
      const hotel = await createHotel();

      const response = await server()
        .get(`/hotels/${hotel.id}`)
        .set(user)
        .expect(200);

      expect(response.body).toMatchObject(hotel);
    });

    it("gets 404 for a missing hotel", async () => {
      await server().get(`/hotels/${missingId}`).set(user).expect(404);
    });

    it("cannot create a hotel", async () => {
      const dto = buildHotel();

      await server().post("/hotels").set(user).send(dto).expect(403);

      expect(await hotelRepository.findOneBy({ email: dto.email })).toBeNull();
    });

    it("cannot update a hotel", async () => {
      const hotel = await createHotel();

      await server()
        .patch(`/hotels/${hotel.id}`)
        .set(user)
        .send({ name: "Hacked" })
        .expect(403);

      const stored = await hotelRepository.findOneBy({ id: hotel.id });
      expect(stored?.name).toBe(hotel.name);
    });

    it("cannot delete a hotel", async () => {
      const hotel = await createHotel();

      await server().delete(`/hotels/${hotel.id}`).set(user).expect(403);

      expect(await hotelRepository.findOneBy({ id: hotel.id })).not.toBeNull();
    });
  });
});
