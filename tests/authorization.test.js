const request = require("supertest");
const app = require("../server");
const { registerAndLogin, createStudent } = require("./helpers");

describe("student ownership authorization", () => {
  test("users can read only their own records and cannot access, update, or delete another user's record", async () => {
    const owner = await registerAndLogin("owner@example.com");
    const otherUser = await registerAndLogin("other@example.com");
    const created = await createStudent(owner.token, {
      email: "private.student@example.com"
    });
    const studentId = created.body.data.id;

    const ownerList = await request(app)
      .get("/api/students")
      .set("Authorization", `Bearer ${owner.token}`);
    const otherUsersList = await request(app)
      .get("/api/students")
      .set("Authorization", `Bearer ${otherUser.token}`);
    const guessedRecord = await request(app)
      .get(`/api/students/${studentId}`)
      .set("Authorization", `Bearer ${otherUser.token}`);
    const updateAttempt = await request(app)
      .put(`/api/students/${studentId}`)
      .set("Authorization", `Bearer ${otherUser.token}`)
      .send({
        name: "Hijacked Student",
        email: "private.student@example.com",
        course: "Data Science",
        age: 22
      });
    const deleteAttempt = await request(app)
      .delete(`/api/students/${studentId}`)
      .set("Authorization", `Bearer ${otherUser.token}`);

    expect(ownerList.status).toBe(200);
    expect(ownerList.body.data.map((student) => student.id)).toEqual([studentId]);
    expect(otherUsersList.status).toBe(200);
    expect(otherUsersList.body.data).toEqual([]);
    expect(guessedRecord.status).toBe(404);
    expect(updateAttempt.status).toBe(404);
    expect(deleteAttempt.status).toBe(404);

    const ownerCanStillRead = await request(app)
      .get(`/api/students/${studentId}`)
      .set("Authorization", `Bearer ${owner.token}`);
    expect(ownerCanStillRead.status).toBe(200);
    expect(ownerCanStillRead.body.data.name).toBe("Owned Student");
  });
});
