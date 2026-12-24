const { ZodError } = require("zod");
const AppError = require("../utils/AppError");

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON",
      errors: [
        {
          field: "body",
          message: "Request body contains invalid JSON"
        }
      ]
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message
      }))
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }

  if (
    (err.code === "SQLITE_CONSTRAINT_UNIQUE" || err.code === "SQLITE_CONSTRAINT") &&
    typeof err.message === "string"
  ) {
    if (err.message.includes("UNIQUE constraint failed: users.email")) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    if (err.message.includes("UNIQUE constraint failed: students.email")) {
      return res.status(409).json({
        success: false,
        message: "A student with this email already exists"
      });
    }
  }

  console.error("Unexpected server error:", err);
  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
}

module.exports = errorHandler;
