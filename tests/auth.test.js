const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const app = require("../server");
const db = require("../database/connection");
const { registerAndLogin } = require("./helpers");

describe("authentication", () => {
  test("registers a user with a bcrypt hash and returns no password data", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Asha Rao",
        email: "asha@example.com",
        password: "correct-horse-battery"
      });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      name: "Asha Rao",
      email: "asha@example.com"
    });
    expect(response.body.data).not.toHaveProperty("password");
    expect(response.body.data).not.toHaveProperty("password_hash");

    const storedUser = await db("users").where({ email: "asha@example.com" }).first();
    expect(storedUser.password_hash).not.toBe("correct-horse-battery");
    expect(await bcrypt.compare("correct-horse-battery", storedUser.password_hash)).toBe(true);
    expect(JSON.stringify(response.body)).not.toContain(storedUser.password_hash);
  });

  test("rejects duplicate email addresses without exposing database details", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Asha Rao",
        email: "asha@example.com",
        password: "correct-horse-battery"
      });

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Another Asha",
        email: "ASHA@example.com",
        password: "another-correct-password"
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/already exists/i);
    expect(JSON.stringify(response.body)).not.toMatch(/sqlite|constraint|stack/i);
  });

  test("validates registration fields", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "A",
        email: "not-an-email",
        password: "short"
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Validation failed");
    expect(await db("users").count({ count: "*" }).first()).toEqual({ count: 0 });
  });

  test("logs in and returns a signed expiring token without the hash", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Asha Rao",
        email: "asha@example.com",
        password: "correct-horse-battery"
      });

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "ASHA@example.com",
        password: "correct-horse-battery"
      });

    expect(response.status).toBe(200);
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user.email).toBe("asha@example.com");
    expect(response.body.data.user).not.toHaveProperty("password_hash");
    expect(jwt.verify(response.body.data.token, process.env.JWT_SECRET).sub).toBe(
      String(response.body.data.user.id)
    );
    expect(jwt.decode(response.body.data.token).exp).toEqual(expect.any(Number));
  });

  test("returns the same safe error for an unknown account and a wrong password", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Asha Rao",
        email: "asha@example.com",
        password: "correct-horse-battery"
      });

    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: "asha@example.com", password: "wrong-password" });
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: "missing@example.com", password: "wrong-password" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body.message).toBe("Invalid email or password");
  });

  test("rejects missing login fields", async () => {
    const response = await request(app).post("/api/auth/login").send({});

    expect(response.status).toBe(400);
  });

  test("rejects requests without a token", async () => {
    const response = await request(app).get("/api/students");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Authentication required");
  });

  test("rejects invalid and expired tokens", async () => {
    const invalid = await request(app)
      .get("/api/students")
      .set("Authorization", "Bearer not-a-jwt");
    const expiredToken = jwt.sign(
      { sub: "1" },
      process.env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: -1 }
    );
    const expired = await request(app)
      .get("/api/students")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(invalid.status).toBe(401);
    expect(expired.status).toBe(401);
    expect(invalid.body.message).toBe(expired.body.message);
  });

  test("accepts a valid token on protected routes", async () => {
    const { token } = await registerAndLogin("valid-token@example.com");
    const response = await request(app)
      .get("/api/students")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
  });
});
