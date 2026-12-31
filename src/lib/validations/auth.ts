import { z } from 'zod';

const phoneOrEmailRegex = /^(\+?[\d\s-]{10,16}|[^\s@]+@[^\s@]+\.[^\s@]+)$/;

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .regex(phoneOrEmailRegex, 'Enter a valid 10-digit phone number or email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
    familyName: z.string().trim().min(2, 'Family name must be at least 2 characters').max(80),
    identifier: z
      .string()
      .trim()
      .regex(phoneOrEmailRegex, 'Enter a valid 10-digit phone number or email address'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
