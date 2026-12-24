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
    project: "UpStart Interns - Task 01: HTTP Server and Routing",
    description:
      "A REST API built with Node.js and Express. Student data is stored in memory and resets when the server restarts.",
    endpoints: {
      students: "/api/students",
      courses: "/api/courses"
    }
  });
});

app.use("/api/students", studentRoutes);
app.use("/api/courses", courseRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Student Management API is running at http://localhost:${PORT}`);
});
