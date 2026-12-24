const AppError = require("../utils/AppError");
const db = require("../database/connection");

const studentColumns = [
  "id",
  "name",
  "email",
  "course",
  "age",
  "created_at",
  "updated_at"
];

function parseStudentId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
    throw new AppError("Student not found", 404);
  }
  return id;
}

async function getStudents(req, res, next) {
  try {
    const students = await db("students")
      .select(studentColumns)
      .where({ user_id: req.authenticatedUser.id })
      .orderBy("id");
    return res.status(200).json({
      success: true,
      message: "Students retrieved successfully",
      data: students
    });
  } catch (error) {
    return next(error);
  }
}

async function getStudentById(req, res, next) {
  try {
    const id = parseStudentId(req.params.id);
    const student = await db("students")
      .select(studentColumns)
      .where({ id, user_id: req.authenticatedUser.id })
      .first();

    if (!student) {
      throw new AppError("Student not found", 404);
    }

    return res.status(200).json({
      success: true,
      message: "Student retrieved successfully",
      data: student
    });
  } catch (error) {
    return next(error);
  }
}

async function createStudent(req, res, next) {
  try {
    const [id] = await db("students")
      .insert({
        ...req.validatedBody,
        user_id: req.authenticatedUser.id
      });
    const student = await db("students")
      .select(studentColumns)
      .where({ id, user_id: req.authenticatedUser.id })
      .first();

    return res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: student
    });
  } catch (error) {
    return next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const id = parseStudentId(req.params.id);
    const updatedCount = await db("students")
      .where({ id, user_id: req.authenticatedUser.id })
      .update({
        ...req.validatedBody,
        updated_at: db.fn.now()
      });

    if (updatedCount === 0) {
      throw new AppError("Student not found", 404);
    }

    const student = await db("students")
      .select(studentColumns)
      .where({ id, user_id: req.authenticatedUser.id })
      .first();
    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: student
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const id = parseStudentId(req.params.id);
    const student = await db("students")
      .select(studentColumns)
      .where({ id, user_id: req.authenticatedUser.id })
      .first();

    if (!student) {
      throw new AppError("Student not found", 404);
    }

    await db("students").where({ id, user_id: req.authenticatedUser.id }).del();
    return res.status(200).json({
      success: true,
      message: "Student deleted successfully",
      data: student
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
};
