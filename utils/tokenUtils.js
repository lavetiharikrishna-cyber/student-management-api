const jwt = require("jsonwebtoken");
const AppError = require("./AppError");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 bytes");
  }
  return secret;
}

function createToken(userId) {
  return jwt.sign(
    { sub: String(userId) },
    getJwtSecret(),
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "1h"
    }
  );
}

function verifyToken(token) {
  try {
    return jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"]
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError("Invalid or expired authentication token", 401);
    }
    throw error;
  }
}

module.exports = {
  createToken,
  verifyToken
};
