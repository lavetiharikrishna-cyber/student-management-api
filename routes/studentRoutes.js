const express = require("express");
const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
} = require("../controllers/studentController");
const validateRequest = require("../middleware/validateRequest");
const authMiddleware = require("../middleware/authMiddleware");
const studentSchema = require("../schemas/studentSchema");

const router = express.Router();

router.use(authMiddleware);
router.get("/", getStudents);
router.get("/:id", getStudentById);
router.post("/", validateRequest(studentSchema), createStudent);
router.put("/:id", validateRequest(studentSchema), updateStudent);
router.delete("/:id", deleteStudent);

module.exports = router;
