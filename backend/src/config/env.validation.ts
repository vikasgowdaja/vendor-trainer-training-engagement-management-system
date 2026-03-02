import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().default(3000),
  FRONTEND_URL: Joi.string().uri().default('http://localhost:3001'),
  DATABASE_URL: Joi.string().default('postgresql://postgres:postgres@localhost:5432/trainerp'),
  JWT_ACCESS_SECRET: Joi.string().default('change_me_access'),
  JWT_REFRESH_SECRET: Joi.string().default('change_me_refresh'),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
  S3_ENDPOINT: Joi.string().allow('', null),
  S3_BUCKET: Joi.string().allow('', null),
  S3_ACCESS_KEY: Joi.string().allow('', null),
  S3_SECRET_KEY: Joi.string().allow('', null),
  S3_REGION: Joi.string().allow('', null),
  S3_PUBLIC_BASE_URL: Joi.string().allow('', null),
  SMTP_HOST: Joi.string().allow('', null),
  SMTP_PORT: Joi.number().default(587),
  SMTP_USER: Joi.string().allow('', null),
  SMTP_PASS: Joi.string().allow('', null),
  SMTP_FROM: Joi.string().email().allow('', null),
});