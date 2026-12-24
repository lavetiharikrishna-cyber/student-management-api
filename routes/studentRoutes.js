const express = require("express");
const {
  getStudents,
  getStudentById,
  createStudent
} = require("../controllers/studentController");
const validateRequest = require("../middleware/validateRequest");
const studentSchema = require("../schemas/studentSchema");

const router = express.Router();

router.get("/", getStudents);
router.get("/:id", getStudentById);
router.post("/", validateRequest(studentSchema), createStudent);

module.exports = router;
