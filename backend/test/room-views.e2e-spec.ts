import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import request from "supertest";
import { In, Repository } from "typeorm";
import { AppModule } from "../src/app.module.js";
import { Role } from "../src/auth/enums/role.enum.js";
import { RoomView } from "../src/room-views/entities/room-view.entity.js";

describe("Room Views (e2e)", () => {
  let app: INestApplication;
  let roomViewRepository: Repository<RoomView>;

  const seed = `e2e-view-${Date.now()}`;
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

  const createView = async (name = buildName()) => {
    const response = await server()
      .post("/room-views")
      .set(admin)
      .send({ name })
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

    roomViewRepository = moduleRef.get(getRepositoryToken(RoomView));

    admin = await login("ADMIN", Role.ADMIN);
    user = await login("USER", Role.USER);
  });

  afterAll(async () => {
    if (createdIds.length > 0) {
      await roomViewRepository.delete({ id: In(createdIds) });
    }

    await app?.close();
  });

  describe("unauthenticated", () => {
    it.each([
      ["post", "/room-views"],
      ["get", "/room-views"],
      ["get", "/room-views/1"],
      ["patch", "/room-views/1"],
      ["delete", "/room-views/1"],
    ] as const)("%s %s returns 401", async (method, url) => {
      await server()[method](url).expect(401);
    });

    it("rejects a malformed token", async () => {
      await server()
        .get("/room-views")
        .set("Authorization", "Bearer not-a-token")
        .expect(401);
    });
  });

  describe("admin", () => {
    it("creates a room view", async () => {
      const name = buildName();

      const response = await server()
        .post("/room-views")
        .set(admin)
        .send({ name })
        .expect(201);

      createdIds.push(Number(response.body.id));

      expect(response.body).toMatchObject({
        id: expect.any(Number),
        name,
      });
    });

    it("lists room views", async () => {
      const view = await createView();

      const response = await server()
        .get("/room-views")
        .set(admin)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: view.id, name: view.name }),
        ]),
      );
    });

    it("gets a room view by id", async () => {
      const view = await createView();

      const response = await server()
        .get(`/room-views/${view.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toMatchObject(view);
    });

    it("updates a room view", async () => {
      const view = await createView();
      const name = buildName();

      const response = await server()
        .patch(`/room-views/${view.id}`)
        .set(admin)
        .send({ name })
        .expect(200);

      expect(response.body).toMatchObject({ id: view.id, name });
    });

    it("deletes a room view", async () => {
      const view = await createView();

      const response = await server()
        .delete(`/room-views/${view.id}`)
        .set(admin)
        .expect(200);

      expect(response.body).toEqual({
        message: `RoomView with ID ${view.id} successfully deleted`,
      });

      await server().get(`/room-views/${view.id}`).set(admin).expect(404);
    });

    it("rejects an empty body on create", async () => {
      await server().post("/room-views").set(admin).send({}).expect(400);
    });

    it.each([
      ["an empty name", ""],
      ["a non-string name", 123],
      ["a null name", null],
    ])("rejects %s on create", async (_label, name) => {
      await server().post("/room-views").set(admin).send({ name }).expect(400);
    });

    it("rejects unknown fields on create", async () => {
      await server()
        .post("/room-views")
        .set(admin)
        .send({ name: buildName(), price: 10 })
        .expect(400);
    });

    it("rejects null on update", async () => {
      const view = await createView();

      await server()
        .patch(`/room-views/${view.id}`)
        .set(admin)
        .send({ name: null })
        .expect(400);
    });

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 404 for a missing room view",
      async (method) => {
        await server()[method](`/room-views/${missingId}`)
          .set(admin)
          .expect(404);
      },
    );

    it.each(["get", "patch", "delete"] as const)(
      "%s returns 400 for a non-numeric id",
      async (method) => {
        await server()[method]("/room-views/abc").set(admin).expect(400);
      },
    );
  });

  describe("user", () => {
    it("lists room views", async () => {
      const view = await createView();

      const response = await server()
        .get("/room-views")
        .set(user)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: view.id })]),
      );
    });

    it("gets a room view by id", async () => {
      const view = await createView();

      const response = await server()
        .get(`/room-views/${view.id}`)
        .set(user)
        .expect(200);

      expect(response.body).toMatchObject({ id: view.id, name: view.name });
    });

    it("gets 404 for a missing room view", async () => {
      await server().get(`/room-views/${missingId}`).set(user).expect(404);
    });

    it("cannot create a room view", async () => {
      await server()
        .post("/room-views")
        .set(user)
        .send({ name: buildName() })
        .expect(403);
    });

    it("cannot update a room view", async () => {
      const view = await createView();

      await server()
        .patch(`/room-views/${view.id}`)
        .set(user)
        .send({ name: buildName() })
        .expect(403);
    });

    it("cannot delete a room view", async () => {
      const view = await createView();

      await server().delete(`/room-views/${view.id}`).set(user).expect(403);
    });
  });
});
