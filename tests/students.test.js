const request = require("supertest");
const app = require("../server");
const db = require("../database/connection");
const { registerAndLogin, createStudent } = require("./helpers");

describe("student API", () => {
  test("creates a student for the authenticated user only", async () => {
    const { token, user } = await registerAndLogin("owner@example.com");
    const response = await createStudent(token);

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      name: "Owned Student",
      email: "owned.student@example.com"
    });
    expect(response.body.data).not.toHaveProperty("user_id");

    const storedStudent = await db("students")
      .where({ id: response.body.data.id })
      .first();
    expect(storedStudent.user_id).toBe(user.id);
  });

  test("allows the owner to read, update, and delete their student", async () => {
    const { token } = await registerAndLogin("crud-owner@example.com");
    const created = await createStudent(token, {
      email: "crud.student@example.com"
    });
    const studentId = created.body.data.id;
    const authorization = `Bearer ${token}`;

    const read = await request(app)
      .get(`/api/students/${studentId}`)
      .set("Authorization", authorization);
    const updated = await request(app)
      .put(`/api/students/${studentId}`)
      .set("Authorization", authorization)
      .send({
        name: "Updated Student",
        email: "crud.student@example.com",
        course: "Data Science",
        age: 21
      });
    const deleted = await request(app)
      .delete(`/api/students/${studentId}`)
      .set("Authorization", authorization);
    const missing = await request(app)
      .get(`/api/students/${studentId}`)
      .set("Authorization", authorization);

    expect(read.status).toBe(200);
    expect(updated.status).toBe(200);
    expect(updated.body.data.course).toBe("Data Science");
    expect(deleted.status).toBe(200);
    expect(missing.status).toBe(404);
  });

  test("enforces the student owner foreign key", async () => {
    await registerAndLogin("foreign-key@example.com");
    const orphanUserId = Number.MAX_SAFE_INTEGER;

    const foreignKeyStatus = await db.raw("PRAGMA foreign_keys");
    const studentForeignKeys = await db.raw("PRAGMA foreign_key_list(students)");
    expect(foreignKeyStatus[0].foreign_keys).toBe(1);
    expect(studentForeignKeys.some((foreignKey) => (
      foreignKey.table === "users" && foreignKey.from === "user_id"
    ))).toBe(true);
    expect(await db("users").where({ id: orphanUserId }).first()).toBeUndefined();
    let foreignKeyError;
    try {
      await db("students").insert({
        name: "Orphan Student",
        email: "orphan.student@example.com",
        course: "Computer Science",
        age: 20,
        user_id: orphanUserId
      });
    } catch (error) {
      foreignKeyError = error;
    }

    expect(foreignKeyError).toBeDefined();
    expect(foreignKeyError.code).toBe("SQLITE_CONSTRAINT_FOREIGNKEY");
  });

  test.each([
    [{ email: "owned.student@example.com" }],
    [{ name: "Owned Student", email: "invalid", course: "Computer Science", age: 20 }],
    [{
      name: "Owned Student",
      email: "owned.student@example.com",
      course: "Computer Science",
      age: 20,
      user_id: 999
    }]
  ])("rejects invalid student input: %j", async (body) => {
    const { token } = await registerAndLogin("validation@example.com");
    const response = await request(app)
      .post("/api/students")
      .set("Authorization", `Bearer ${token}`)
      .send(body);

    expect(response.status).toBe(400);
  });

  test("returns a safe validation error for malformed JSON", async () => {
    const { token } = await registerAndLogin("malformed@example.com");
    const response = await request(app)
      .post("/api/students")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .send("{malformed");

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid JSON");
    expect(JSON.stringify(response.body)).not.toMatch(/stack|syntaxerror/i);
  });

  test("keeps the existing welcome and public courses endpoints public", async () => {
    const welcome = await request(app).get("/");
    const courses = await request(app).get("/api/courses");

    expect(welcome.status).toBe(200);
    expect(courses.status).toBe(200);
    expect(courses.body.data.length).toBeGreaterThan(0);
  });
});
