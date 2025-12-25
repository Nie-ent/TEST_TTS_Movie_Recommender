/**
 * Movie Routes
 */

import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { createMovieSchema, updateMovieSchema } from '../schemas/validation.js';

const router = Router();
const prisma = new PrismaClient();

// GET /api/movies - Get all movies
router.get('/', async (req, res) => {
    try {
        const movies = await prisma.movie.findMany({
            include: {
                _count: {
                    select: { ratings: true },
                },
                ratings: {
                    select: { score: true },
                },
            },
        });

        // Calculate average rating for each movie
        const moviesWithAvg = movies.map(movie => ({
            id: movie.id,
            title: movie.title,
            genre: movie.genre,
            year: movie.year,
            poster: movie.poster,
            ratingCount: movie._count.ratings,
            averageRating: movie.ratings.length > 0
                ? movie.ratings.reduce((sum, r) => sum + r.score, 0) / movie.ratings.length
                : null,
        }));

        res.json(moviesWithAvg);
    } catch (error) {
        console.error('Get movies error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/movies/:id - Get movie by ID
router.get('/:id', async (req, res) => {
    try {
        const movie = await prisma.movie.findUnique({
            where: { id: parseInt(req.params.id) },
            include: {
                ratings: {
                    include: {
                        user: {
                            select: { id: true, name: true },
                        },
                    },
                },
            },
        });

        if (!movie) {
            res.status(404).json({ error: 'Movie not found' });
            return;
        }

        res.json(movie);
    } catch (error) {
        console.error('Get movie error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/movies - Create new movie (auth required)
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const validatedData = createMovieSchema.parse(req.body);

        const movie = await prisma.movie.create({
            data: validatedData,
        });

        res.status(201).json(movie);
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors });
            return;
        }
        if (error.code === 'P2002') {
            res.status(400).json({ error: 'Movie with this title already exists' });
            return;
        }
        console.error('Create movie error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PUT /api/movies/:id - Update movie (auth required)
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const validatedData = updateMovieSchema.parse(req.body);

        const movie = await prisma.movie.update({
            where: { id: parseInt(req.params.id) },
            data: validatedData,
        });

        res.json(movie);
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors });
            return;
        }
        if (error.code === 'P2025') {
            res.status(404).json({ error: 'Movie not found' });
            return;
        }
        console.error('Update movie error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/movies/:id - Delete movie (auth required)
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        await prisma.movie.delete({
            where: { id: parseInt(req.params.id) },
        });

        res.json({ message: 'Movie deleted successfully' });
    } catch (error: any) {
        if (error.code === 'P2025') {
            res.status(404).json({ error: 'Movie not found' });
            return;
        }
        console.error('Delete movie error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
