const { z } = require("zod");

const studentSchema = z
  .object({
    name: z
      .string({
        error: (issue) =>
          issue.input === undefined ? "Name is required" : "Name must be a string"
      })
      .trim()
      .min(2, "Name must contain at least 2 characters"),
    email: z
      .string({
        error: (issue) =>
          issue.input === undefined ? "Email is required" : "Email must be a string"
      })
      .trim()
      .email("Invalid email address"),
    course: z
      .string({
        error: (issue) =>
          issue.input === undefined ? "Course is required" : "Course must be a string"
      })
      .trim()
      .min(1, "Course must be a non-empty string"),
    age: z
      .number({
        error: (issue) =>
          issue.input === undefined ? "Age is required" : "Age must be a number"
      })
      .int("Age must be an integer")
      .min(1, "Age must be between 1 and 120")
      .max(120, "Age must be between 1 and 120")
  })
  .strict();

module.exports = studentSchema;
