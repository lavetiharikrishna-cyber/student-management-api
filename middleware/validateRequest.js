const { ZodError } = require("zod");

function validateRequest(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(result.error);
    }

    req.validatedBody = result.data;
    return next();
  };
}

module.exports = validateRequest;
