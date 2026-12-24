const students = [
  {
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    course: "Computer Science",
    age: 20
  },
  {
    name: "Meera Reddy",
    email: "meera.reddy@example.com",
    course: "Data Science",
    age: 21
  },
  {
    name: "Arjun Patel",
    email: "arjun.patel@example.com",
    course: "Information Technology",
    age: 22
  },
  {
    name: "Ananya Iyer",
    email: "ananya.iyer@example.com",
    course: "Business Administration",
    age: 19
  },
  {
    name: "Kabir Nair",
    email: "kabir.nair@example.com",
    course: "Computer Science",
    age: 23
  }
];

exports.seed = async function (knex) {
  const owner = await knex("users").select("id").orderBy("id").first();

  if (!owner) {
    throw new Error("Register a user before running the student seed.");
  }

  const emails = students.map((student) => student.email);
  const ownedStudents = students.map((student) => ({
    ...student,
    user_id: owner.id
  }));

  await knex("students").insert(ownedStudents).onConflict("email").ignore();
  await knex("students")
    .whereIn("email", emails)
    .whereNull("user_id")
    .update({ user_id: owner.id });
};
