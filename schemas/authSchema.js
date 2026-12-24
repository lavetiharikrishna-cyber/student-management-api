const { z } = require("zod");

const emailSchema = z
  .string()
  .trim()
  .email("Invalid email address")
  .max(254, "Email must be 254 characters or fewer")
  .transform((email) => email.toLowerCase());

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Password must be 72 UTF-8 bytes or fewer"
  );

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(80, "Name must be 80 characters or fewer"),
    email: emailSchema,
    password: passwordSchema
  })
  .strict();

const loginSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema
  })
  .strict();

module.exports = {
  registerSchema,
  loginSchema
};
