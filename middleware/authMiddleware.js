const AppError = require("../utils/AppError");
const { verifyToken } = require("../utils/tokenUtils");

function authMiddleware(req, res, next) {
  const authorization = req.get("authorization");
  const match = authorization && /^Bearer\s+(\S+)$/i.exec(authorization);

  if (!match) {
    return next(new AppError("Authentication required", 401));
  }

  try {
    const payload = verifyToken(match[1]);
    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId) || userId < 1) {
      throw new AppError("Invalid authentication token", 401);
    }

    req.authenticatedUser = { id: userId };
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = authMiddleware;
