/**
 * Rating Routes
 */

import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { createRatingSchema, updateRatingSchema } from '../schemas/validation.js';

const router = Router();
const prisma = new PrismaClient();

// GET /api/ratings - Get all ratings (for collaborative filtering)
router.get('/', async (req, res) => {
    try {
        const ratings = await prisma.rating.findMany({
            include: {
                user: { select: { id: true, name: true } },
                movie: { select: { id: true, title: true } },
            },
        });

        res.json(ratings);
    } catch (error) {
        console.error('Get ratings error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/ratings/user/:userId - Get ratings by user
router.get('/user/:userId', async (req, res) => {
    try {
        const ratings = await prisma.rating.findMany({
            where: { userId: parseInt(req.params.userId) },
            include: {
                movie: { select: { id: true, title: true, genre: true, poster: true } },
            },
        });

        res.json(ratings);
    } catch (error) {
        console.error('Get user ratings error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/ratings/my - Get current user's ratings
router.get('/my', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const ratings = await prisma.rating.findMany({
            where: { userId: req.userId },
            include: {
                movie: { select: { id: true, title: true, genre: true, poster: true } },
            },
        });

        res.json(ratings);
    } catch (error) {
        console.error('Get my ratings error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/ratings - Create or update rating
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const validatedData = createRatingSchema.parse(req.body);

        // Upsert rating (create or update)
        const rating = await prisma.rating.upsert({
            where: {
                userId_movieId: {
                    userId: req.userId!,
                    movieId: validatedData.movieId,
                },
            },
            update: {
                score: validatedData.score,
            },
            create: {
                userId: req.userId!,
                movieId: validatedData.movieId,
                score: validatedData.score,
            },
            include: {
                movie: { select: { id: true, title: true } },
            },
        });

        res.status(201).json(rating);
    } catch (error: any) {
        if (error.name === 'ZodError') {
            res.status(400).json({ error: error.errors });
            return;
        }
        if (error.code === 'P2003') {
            res.status(400).json({ error: 'Movie not found' });
            return;
        }
        console.error('Create rating error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /api/ratings/:movieId - Delete rating
router.delete('/:movieId', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        await prisma.rating.delete({
            where: {
                userId_movieId: {
                    userId: req.userId!,
                    movieId: parseInt(req.params.movieId),
                },
            },
        });

        res.json({ message: 'Rating deleted successfully' });
    } catch (error: any) {
        if (error.code === 'P2025') {
            res.status(404).json({ error: 'Rating not found' });
            return;
        }
        console.error('Delete rating error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
