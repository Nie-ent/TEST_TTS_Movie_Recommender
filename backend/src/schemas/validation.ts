import { z } from 'zod';

// Auth schemas
export const registerSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
});

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

// Movie schemas
export const createMovieSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    genre: z.string().optional(),
    year: z.number().int().min(1900).max(2100).optional(),
    poster: z.string().url().optional(),
});

export const updateMovieSchema = createMovieSchema.partial();

// Rating schemas
export const createRatingSchema = z.object({
    movieId: z.number().int().positive(),
    score: z.number().min(1).max(5),
});

export const updateRatingSchema = z.object({
    score: z.number().min(1).max(5),
});

// Types
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateMovieInput = z.infer<typeof createMovieSchema>;
export type UpdateMovieInput = z.infer<typeof updateMovieSchema>;
export type CreateRatingInput = z.infer<typeof createRatingSchema>;
export type UpdateRatingInput = z.infer<typeof updateRatingSchema>;
