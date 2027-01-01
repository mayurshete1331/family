import { z } from 'zod';

const optionalPhoneRegex = /^(\+?[\d\s-]{10,16})?$/;

export const loginSchema = z.object({
  identifier: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
    familyName: z.string().trim().min(2, 'Family name must be at least 2 characters').max(80),
    identifier: z.string().trim().email('Enter a valid email address'),
    phone: z
      .string()
      .trim()
      .regex(optionalPhoneRegex, 'Enter a valid 10-digit phone number')
      .optional()
      .or(z.literal('')),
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
