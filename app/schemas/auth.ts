import { z } from 'zod/v4'

export function createLoginSchema(t: (key: string) => string) {
  return z.object({
    email: z.email(t('auth.errors.invalidEmail')),
    password: z.string().min(1, t('auth.errors.passwordRequired')),
  })
}

export function createRegisterSchema(t: (key: string) => string) {
  return z
    .object({
      email: z.email(t('auth.errors.invalidEmail')),
      username: z
        .string()
        .min(3, t('auth.errors.invalidUsername'))
        .max(32, t('auth.errors.invalidUsername'))
        .regex(/^[a-zA-Z0-9_]+$/, t('auth.errors.invalidUsername')),
      password: z
        .string()
        .min(8, t('auth.errors.weakPassword'))
        .regex(/[a-zA-Z]/, t('auth.errors.weakPassword'))
        .regex(/\d/, t('auth.errors.weakPassword')),
      confirmPassword: z.string().min(1, t('auth.errors.passwordRequired')),
    })
    .refine(data => data.password === data.confirmPassword, {
      message: t('user.passwordMismatch'),
      path: ['confirmPassword'],
    })
}

// POST /auth/link/email — same email/password rules as registration.
export function createLinkEmailSchema(t: (key: string) => string) {
  return z
    .object({
      email: z.email(t('auth.errors.invalidEmail')),
      password: z
        .string()
        .min(8, t('auth.errors.weakPassword'))
        .regex(/[a-zA-Z]/, t('auth.errors.weakPassword'))
        .regex(/\d/, t('auth.errors.weakPassword')),
      confirmPassword: z.string().min(1, t('auth.errors.passwordRequired')),
    })
    .refine(data => data.password === data.confirmPassword, {
      message: t('user.passwordMismatch'),
      path: ['confirmPassword'],
    })
}

export function createChangePasswordSchema(t: (key: string) => string) {
  return z
    .object({
      currentPassword: z.string().min(1, t('auth.errors.passwordRequired')),
      newPassword: z
        .string()
        .min(8, t('auth.errors.weakNewPassword'))
        .regex(/[a-zA-Z]/, t('auth.errors.weakNewPassword'))
        .regex(/\d/, t('auth.errors.weakNewPassword')),
      confirmPassword: z.string().min(1, t('auth.errors.passwordRequired')),
    })
    .refine(data => data.newPassword === data.confirmPassword, {
      message: t('user.passwordMismatch'),
      path: ['confirmPassword'],
    })
}
