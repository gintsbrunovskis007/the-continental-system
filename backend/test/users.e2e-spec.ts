import { Test } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { AppModule } from "../src/app.module";

const TEST_ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
const TEST_ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;

const TEST_USER_EMAIL = process.env.TEST_USER_EMAIL;
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD;

const uniqueEmail = () => `user${randomUUID()}@example.com`;

const uniquePhoneNumber = () =>
  `+3712${Math.floor(1000000 + Math.random() * 9000000)}`;

const userPayload = (overrides: Record<string, unknown> = {}) => ({
  firstName: "John",
  lastName: "Doe",
  email: uniqueEmail(),
  password: "Password123",
  dateOfBirth: "1995-05-15",
  phoneNumber: uniquePhoneNumber(),
  ...overrides,
});

describe("Users E2E", () => {
  let app: INestApplication;

  let adminToken: string;
  let userToken: string;
  let peterGriffinToken: string;

  let peterGriffinId: number;
  let homerSimpsonId: number;

  const login = async (email: string, password: string): Promise<string> => {
    const response = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email, password })
      .expect(200);

    return response.body.access_token;
  };

  beforeAll(async () => {
    if (
      !TEST_ADMIN_EMAIL ||
      !TEST_ADMIN_PASSWORD ||
      !TEST_USER_EMAIL ||
      !TEST_USER_PASSWORD
    ) {
      throw new Error(
        "Set TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD, TEST_USER_EMAIL and TEST_USER_PASSWORD.",
      );
    }

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    adminToken = await login(TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD);

    userToken = await login(TEST_USER_EMAIL, TEST_USER_PASSWORD);

    const peter = userPayload({
      firstName: "Peter",
      lastName: "Griffin",
    });

    const peterResponse = await request(app.getHttpServer())
      .post("/users")
      .send(peter)
      .expect(201);

    peterGriffinId = Number(peterResponse.body.id);

    peterGriffinToken = await login(
      peter.email as string,
      peter.password as string,
    );
  });

  afterAll(async () => {
    await app?.close();
  });

  it("should reject invalid login credentials", async () => {
    await request(app.getHttpServer())
      .post("/auth/login")
      .send({
        email: TEST_ADMIN_EMAIL,
        password: "WrongPassword123",
      })
      .expect(401);
  });

  it("should reject missing login fields", async () => {
    await request(app.getHttpServer()).post("/auth/login").send({}).expect(400);
  });

  it("should allow a client to create a user account", async () => {
    const payload = userPayload({
      firstName: "Peter",
      lastName: "Parker",
    });

    const response = await request(app.getHttpServer())
      .post("/users")
      .send(payload)
      .expect(201);

    expect(response.body).toHaveProperty("id");
    expect(response.body.email).toBe(payload.email);
    expect(response.body).not.toHaveProperty("password");
  });

  it("should reject invalid user data", async () => {
    await request(app.getHttpServer())
      .post("/users")
      .send({
        firstName: "",
        lastName: "Doe",
        email: "not-an-email",
        password: "weak",
        dateOfBirth: "not-a-date",
        phoneNumber: "123",
      })
      .expect(400);
  });

  it("should reject duplicate email registration", async () => {
    const payload = userPayload();

    await request(app.getHttpServer()).post("/users").send(payload).expect(201);

    await request(app.getHttpServer()).post("/users").send(payload).expect(409);
  });

  it("should reject duplicate phone number registration", async () => {
    const phoneNumber = uniquePhoneNumber();

    await request(app.getHttpServer())
      .post("/users")
      .send(userPayload({ phoneNumber }))
      .expect(201);

    await request(app.getHttpServer())
      .post("/users")
      .send(userPayload({ phoneNumber }))
      .expect(409);
  });

  it("should reject GET /users/me without authentication", async () => {
    await request(app.getHttpServer()).get("/users/me").expect(401);
  });

  it("should reject PATCH /users/me without authentication", async () => {
    await request(app.getHttpServer())
      .patch("/users/me")
      .send({ firstName: "Updated" })
      .expect(401);
  });

  it("should reject DELETE /users/me without authentication", async () => {
    await request(app.getHttpServer()).delete("/users/me").expect(401);
  });

  it("should reject GET /users without authentication", async () => {
    await request(app.getHttpServer()).get("/users").expect(401);
  });

  it("should allow a regular user to retrieve their own profile", async () => {
    const response = await request(app.getHttpServer())
      .get("/users/me")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);

    expect(response.body).toHaveProperty("id");
    expect(response.body).toHaveProperty("email");
  });

  it("should forbid a regular user from listing all users", async () => {
    await request(app.getHttpServer())
      .get("/users")
      .set("Authorization", `Bearer ${userToken}`)
      .expect(403);
  });

  it("should forbid a regular user from retrieving another user", async () => {
    await request(app.getHttpServer())
      .get(`/users/${peterGriffinId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .expect(403);
  });

  it("should allow a regular user to update their own account", async () => {
    const response = await request(app.getHttpServer())
      .patch("/users/me")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ firstName: "Jane" })
      .expect(200);

    expect(response.body.first_name ?? response.body.firstName).toBe("Jane");
  });

  it("should reject invalid names when updating own account", async () => {
    await request(app.getHttpServer())
      .patch("/users/me")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ firstName: "John_Doe123" })
      .expect(400);
  });

  it("should prevent a regular user from promoting themselves to admin", async () => {
    await request(app.getHttpServer())
      .patch("/users/me")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ role: "ADMIN" })
      .expect(400);
  });

  it("should forbid a regular user from updating another user's account", async () => {
    await request(app.getHttpServer())
      .patch(`/users/${peterGriffinId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ firstName: "UnauthorizedUpdate" })
      .expect(403);
  });

  it("should forbid a regular user from deleting another user's account", async () => {
    await request(app.getHttpServer())
      .delete(`/users/${peterGriffinId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .expect(403);
  });

  it("should allow an admin to create a user", async () => {
    const payload = userPayload({
      firstName: "Homer",
      lastName: "Simpson",
    });

    const response = await request(app.getHttpServer())
      .post("/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload)
      .expect(201);

    expect(response.body).toHaveProperty("id");
    expect(response.body.email).toBe(payload.email);
    expect(response.body).not.toHaveProperty("password");

    homerSimpsonId = Number(response.body.id);
  });

  it("should allow an admin to list all users", async () => {
    const response = await request(app.getHttpServer())
      .get("/users")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });

  it("should allow an admin to retrieve a user by ID", async () => {
    const response = await request(app.getHttpServer())
      .get(`/users/${homerSimpsonId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    expect(Number(response.body.id)).toBe(homerSimpsonId);
  });

  it("should return 404 for a nonexistent user ID", async () => {
    await request(app.getHttpServer())
      .get("/users/999999999")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(404);
  });

  it("should return 400 for an invalid user ID", async () => {
    await request(app.getHttpServer())
      .get("/users/invalid")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(400);
  });

  it("should allow an admin to update another user", async () => {
    const response = await request(app.getHttpServer())
      .patch(`/users/${homerSimpsonId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ firstName: "Homer-Jay" })
      .expect(200);

    expect(response.body.first_name ?? response.body.firstName).toBe(
      "Homer-Jay",
    );
  });

  it("should return 404 when an admin updates a nonexistent user", async () => {
    await request(app.getHttpServer())
      .patch("/users/999999999")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ firstName: "Nobody" })
      .expect(404);
  });

  it("should allow an admin to delete another user", async () => {
    await request(app.getHttpServer())
      .delete(`/users/${homerSimpsonId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
  });

  it("should return 404 when an admin deletes a nonexistent user", async () => {
    await request(app.getHttpServer())
      .delete("/users/999999999")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(404);
  });

  it("should allow a regular user to delete their own account", async () => {
    expect(peterGriffinId).toBeDefined();
    expect(peterGriffinToken).toBeDefined();

    await request(app.getHttpServer())
      .delete("/users/me")
      .set("Authorization", `Bearer ${peterGriffinToken}`)
      .expect(200);
  });
});
