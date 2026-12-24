const express = require("express");
const studentRoutes = require("./routes/studentRoutes");
const courseRoutes = require("./routes/courseRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Student Management API",
    project:
      "UpStart Interns - Task 01 HTTP Server and Routing, Task 02 Validation and Error Handling, Task 03 Database Layer with Migrations",
    description:
      "A REST API built with Node.js and Express. Student data is stored persistently in SQLite.",
    endpoints: {
      students: "/api/students",
      courses: "/api/courses"
    }
  });
});

app.use("/api/students", studentRoutes);
app.use("/api/courses", courseRoutes);

app.use((req, res, next) => {
  const AppError = require("./utils/AppError");
  next(new AppError("Route not found", 404));
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Student Management API is running at http://localhost:${PORT}`);
  });
}

module.exports = app;
