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
    return res.status(404).json({
      success: false,
      message: `Student with ID "${req.params.id}" was not found`
    });
  }

  return res.status(200).json({
    success: true,
    message: "Student retrieved successfully",
    data: student
  });
}

function createStudent(req, res) {
  if (
    req.body === null ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({
      success: false,
      message: "Student data must be a JSON object",
      errors: ["request body must be a JSON object"]
    });
  }

  const { name, age, email, course } = req.body;
  const errors = [];

  if (typeof name !== "string" || name.trim().length === 0) {
    errors.push("name must be a non-empty string");
  }

  if (!Number.isInteger(age) || age < 1 || age > 120) {
    errors.push("age must be an integer between 1 and 120");
  }

  if (typeof course !== "string" || course.trim().length === 0) {
    errors.push("course must be a non-empty string");
  }

  if (
    email !== undefined &&
    (typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
  ) {
    errors.push("email must be a valid email address when provided");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Student data is invalid",
      errors
    });
  }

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
