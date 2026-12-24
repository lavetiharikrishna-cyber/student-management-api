const request = require("supertest");
const app = require("../server");

async function registerAndLogin(email = "student@example.com") {
  const registration = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test Student",
      email,
      password: "correct-horse-battery"
    });

  if (registration.status !== 201) {
    throw new Error(`Test user registration failed with ${registration.status}`);
  }

  const login = await request(app)
    .post("/api/auth/login")
    .send({
      email,
      password: "correct-horse-battery"
    });

  if (login.status !== 200) {
    throw new Error(`Test user login failed with ${login.status}`);
  }

  return {
    token: login.body.data.token,
    user: login.body.data.user
  };
}

async function createStudent(token, overrides = {}) {
  return request(app)
    .post("/api/students")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Owned Student",
      email: "owned.student@example.com",
      course: "Computer Science",
      age: 20,
      ...overrides
    });
}

module.exports = {
  registerAndLogin,
  createStudent
};
