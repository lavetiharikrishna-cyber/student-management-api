const bcrypt = require("bcrypt");
const AppError = require("../utils/AppError");
const db = require("../database/connection");
const { createToken } = require("../utils/tokenUtils");

const BCRYPT_ROUNDS = 12;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("invalid-login-dummy-password", BCRYPT_ROUNDS);

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    created_at: user.created_at,
    updated_at: user.updated_at
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.validatedBody;
    const existingUser = await db("users").where({ email }).first("id");

    if (existingUser) {
      throw new AppError("An account with this email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const [id] = await db("users").insert({
      name,
      email,
      password_hash: passwordHash
    });
    const user = await db("users").where({ id }).first();

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: publicUser(user)
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const user = await db("users").where({ email }).first();
    const passwordHash = user ? user.password_hash : DUMMY_PASSWORD_HASH;
    const passwordMatches = await bcrypt.compare(password, passwordHash);

    if (!user || !passwordMatches) {
      throw new AppError("Invalid email or password", 401);
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token: createToken(user.id),
        user: publicUser(user)
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login
};
