import InvariantError from '../exceptions/invariant-error.js';

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    return next(new InvariantError(result.error.issues[0].message));
  }
  req.validated = result.data;
  return next();
};
