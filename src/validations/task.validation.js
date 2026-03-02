import Joi from "joi";

export const registerSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().min(10).required(),
  token: Joi.string(),
});
