const Joi = require('joi');

const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address.',
    'any.required': 'Email is required.',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters.',
    'any.required': 'Password is required.',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const createTaskSchema = Joi.object({
  title: Joi.string().trim().max(200).required().messages({
    'any.required': 'Task title is required.',
    'string.max': 'Title must not exceed 200 characters.',
  }),
  description: Joi.string().trim().max(2000).allow('').optional(),
  dueDate: Joi.date().iso().required().messages({
    'date.base': 'Due date must be a valid date.',
    'date.format': 'Due date must be in ISO format (YYYY-MM-DD).',
    'any.required': 'Due date is required.',
  }),
  status: Joi.string().valid('pending', 'completed').optional(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().max(200).optional(),
  description: Joi.string().trim().max(2000).allow('').optional(),
  dueDate: Joi.date().iso().optional(),
  status: Joi.string().valid('pending', 'completed').optional(),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update.',
});

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => d.message);
    return res.status(400).json({ status: 'error', errors: details });
  }
  next();
};

module.exports = {
  validateRegister: validate(registerSchema),
  validateLogin: validate(loginSchema),
  validateCreateTask: validate(createTaskSchema),
  validateUpdateTask: validate(updateTaskSchema),
};
