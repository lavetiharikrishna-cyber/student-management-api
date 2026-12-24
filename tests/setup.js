const db = require("../database/connection");

beforeEach(async () => {
  await db("students").del();
  await db("users").del();
});

afterAll(async () => {
  await db.destroy();
});
