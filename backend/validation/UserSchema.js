import Joi from "joi";

export const register = Joi.object({
  name: Joi.string().min(2).max(50).trim().required().messages({
    "string.base": "Name must be a string",
    "string.min": "Name must be at least 2 characters",
    "string.max": "Name cannot exceed 50 characters",
    "string.empty": "Name is required",
    "any.required": "Name is required",
  }),
  email: Joi.string().email().trim().lowercase().required().messages({
    "string.base": "Email must be a string",
    "string.email": "Please enter a valid email address",
    "string.empty": "Email is required",
    "any.required": "Email is required",
  }),
  password: Joi.string().min(6).max(50).required().messages({
    "string.base": "Password must be a string",
    "string.min": "Password must be at least 6 characters",
    "string.max": "Password cannot exceed 50 characters",
    "string.empty": "Password is required",
    "any.required": "Password is required",
  }),
  address: Joi.string().min(5).max(200).required().messages({
    "string.base": "Address must be a string",
    "string.min": "Address must be at least 5 characters",
    "string.max": "Address cannot exceed 200 characters",
    "string.empty": "Address is required",
    "any.required": "Address is required",
  }),
  MobileNumber: Joi.string()
    .pattern(/^(\+91)?[6-9]\d{9}$/)
    .required()
    .messages({
      "string.base": "Mobile number must be a string",
      "string.empty": "Mobile number is required",
      "string.pattern.base": "Enter a valid 10-digit Indian mobile number",
      "any.required": "Mobile number is required",
    }),
  Role: Joi.string().valid("user", "provider").default("user"),
});

export const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(50).trim().optional(),
  address: Joi.string().min(5).max(200).trim().optional(),
  MobileNumber: Joi.string()
    .pattern(/^(\+91)?[6-9]\d{9}$/)
    .optional()
    .messages({
      "string.pattern.base": "Enter a valid 10-digit Indian mobile number",
    }),
  password: Joi.string().min(6).max(50).optional(),
  image: Joi.string().optional(),
});
