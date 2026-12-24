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

exports.seed = function (knex) {
  return knex("students").insert(students).onConflict("email").ignore();
};
