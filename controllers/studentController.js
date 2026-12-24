const AppError = require("../utils/AppError");

let students = [
  {
    id: 1,
    name: "Hari krishna",
    age: 20,
    email: "lavetiharikrishna@gmail.com",
    course: "Computer Science"
  },
  {
    id: 2,
    name: "suneetha",
    age: 23,
    email: "suneetha@gmail.com",
    course: "Information Technology"
  },
  {
    id: 3,
    name: "harinarayana",
    age: 21,
    email: "harinarayana@gmail.com",
    course: "Business Administration"
  }
];

function getStudents(req, res) {
  res.status(200).json({
    success: true,
    message: "Students retrieved successfully",
    data: students
  });
}

function getStudentById(req, res) {
  const id = Number(req.params.id);
  const student = students.find((item) => item.id === id);

  if (!Number.isInteger(id) || !student) {
    throw new AppError("Student not found", 404);
  }

  return res.status(200).json({
    success: true,
    message: "Student retrieved successfully",
    data: student
  });
}

function createStudent(req, res) {
  const { name, age, email, course } = req.validatedBody;

  const student = {
    id: students.reduce((highestId, item) => Math.max(highestId, item.id), 0) + 1,
    name: name.trim(),
    age,
    ...(email !== undefined ? { email: email.trim() } : {}),
    course: course.trim()
  };

  students.push(student);

  return res.status(201).json({
    success: true,
    message: "Student created successfully",
    data: student
  });
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent
};
