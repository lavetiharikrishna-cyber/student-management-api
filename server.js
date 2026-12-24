require("dotenv").config();

const express = require("express");
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const courseRoutes = require("./routes/courseRoutes");
const errorHandler = require("./middleware/errorHandler");
const AppError = require("./utils/AppError");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Student Management API",
    project:
      "UpStart Interns - Tasks 01-04: Routing, Validation, SQLite Migrations, and Authenticated API",
    description:
      "An authenticated REST API with user-owned student records stored in SQLite.",
    endpoints: {
      auth: "/api/auth",
      students: "/api/students",
      courses: "/api/courses"
    }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/courses", courseRoutes);

app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});

app.use(errorHandler);

if (require.main === module) {
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
    console.error("Set JWT_SECRET to a random value of at least 32 bytes before starting the API.");
    process.exitCode = 1;
  } else {
    app.listen(PORT, () => {
      console.log(`Student Management API is running at http://localhost:${PORT}`);
    });
  }
}

module.exports = app;
