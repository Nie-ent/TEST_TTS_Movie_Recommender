import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
});

export const ratingSchema = z.object({
    movieId: z.number().positive(),
    score: z.number().min(1).max(5),
});

export const movieSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    genre: z.string().optional(),
    year: z.number().min(1900).max(2100).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type RatingInput = z.infer<typeof ratingSchema>;
export type MovieInput = z.infer<typeof movieSchema>;
