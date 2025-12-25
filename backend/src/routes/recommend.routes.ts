/**
 * Recommendation Routes
 * Main endpoint for Collaborative Filtering results
 */

import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { buildSimilarityMatrix, RatingsData } from '../services/similarity.service.js';
import { getPredictionsForUser, getAllPredictions } from '../services/prediction.service.js';
import { getTopRecommendations, getAllRecommendations } from '../services/recommendation.service.js';

const router = Router();
const prisma = new PrismaClient();

/**
 * Helper: Convert database ratings to RatingsData format
 */
async function getRatingsData(): Promise<RatingsData> {
    const ratings = await prisma.rating.findMany();
    const ratingsData: RatingsData = {};

    for (const rating of ratings) {
        if (!ratingsData[rating.userId]) {
            ratingsData[rating.userId] = {};
        }
        ratingsData[rating.userId][rating.movieId] = rating.score;
    }

    return ratingsData;
}

// GET /api/recommend/similarity - Get similarity matrix
router.get('/similarity', async (req, res) => {
    try {
        const ratingsData = await getRatingsData();
        const similarityMatrix = buildSimilarityMatrix(ratingsData);

        // Get user names for display
        const users = await prisma.user.findMany({
            select: { id: true, name: true },
        });
        const userMap = Object.fromEntries(users.map(u => [u.id, u.name]));

        res.json({
            matrix: similarityMatrix,
            users: userMap,
        });
    } catch (error) {
        console.error('Get similarity error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/recommend/predictions - Get predictions for all users
router.get('/predictions', async (req, res) => {
    try {
        const ratingsData = await getRatingsData();
        const similarityMatrix = buildSimilarityMatrix(ratingsData);
        const predictions = getAllPredictions(ratingsData, similarityMatrix);

        // Get movie titles for display
        const movies = await prisma.movie.findMany({
            select: { id: true, title: true },
        });
        const movieMap = Object.fromEntries(movies.map(m => [m.id, m.title]));

        // Get user names
        const users = await prisma.user.findMany({
            select: { id: true, name: true },
        });
        const userMap = Object.fromEntries(users.map(u => [u.id, u.name]));

        res.json({
            predictions,
            movies: movieMap,
            users: userMap,
        });
    } catch (error) {
        console.error('Get predictions error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/recommend/predictions/:userId - Get predictions for specific user
router.get('/predictions/:userId', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const ratingsData = await getRatingsData();

        if (!ratingsData[userId]) {
            res.status(404).json({ error: 'User has no ratings' });
            return;
        }

        const similarityMatrix = buildSimilarityMatrix(ratingsData);
        const predictions = getPredictionsForUser(userId, ratingsData, similarityMatrix);

        // Get movie details
        const movieIds = Object.keys(predictions).map(Number);
        const movies = await prisma.movie.findMany({
            where: { id: { in: movieIds } },
            select: { id: true, title: true, genre: true, poster: true },
        });
        const movieMap = Object.fromEntries(movies.map(m => [m.id, m]));

        // Combine predictions with movie details
        const detailedPredictions = Object.entries(predictions).map(([movieId, score]) => ({
            movie: movieMap[Number(movieId)],
            predictedRating: score,
        }));

        res.json(detailedPredictions);
    } catch (error) {
        console.error('Get user predictions error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/recommend/:userId - Get recommendations for user
router.get('/:userId', async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);
        const topN = parseInt(req.query.topN as string) || 5;

        const ratingsData = await getRatingsData();

        if (!ratingsData[userId]) {
            // User has no ratings - return empty recommendations
            res.json([]);
            return;
        }

        const similarityMatrix = buildSimilarityMatrix(ratingsData);
        const predictions = getPredictionsForUser(userId, ratingsData, similarityMatrix);
        const recommendations = getTopRecommendations(predictions, topN);

        // Get movie details
        const movieIds = recommendations.map(r => r.movieId);
        const movies = await prisma.movie.findMany({
            where: { id: { in: movieIds } },
            select: { id: true, title: true, genre: true, year: true, poster: true },
        });
        const movieMap = Object.fromEntries(movies.map(m => [m.id, m]));

        // Combine recommendations with movie details
        const detailedRecommendations = recommendations.map(rec => ({
            movie: movieMap[rec.movieId],
            predictedRating: rec.predictedRating,
        }));

        res.json(detailedRecommendations);
    } catch (error) {
        console.error('Get recommendations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/recommend/my - Get recommendations for current user
router.get('/my/recommendations', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId!;
        const topN = parseInt(req.query.topN as string) || 5;

        const ratingsData = await getRatingsData();

        if (!ratingsData[userId]) {
            res.json({ message: 'Please rate some movies first', recommendations: [] });
            return;
        }

        const similarityMatrix = buildSimilarityMatrix(ratingsData);
        const predictions = getPredictionsForUser(userId, ratingsData, similarityMatrix);
        const recommendations = getTopRecommendations(predictions, topN);

        // Get movie details
        const movieIds = recommendations.map(r => r.movieId);
        const movies = await prisma.movie.findMany({
            where: { id: { in: movieIds } },
            select: { id: true, title: true, genre: true, year: true, poster: true },
        });
        const movieMap = Object.fromEntries(movies.map(m => [m.id, m]));

        const detailedRecommendations = recommendations.map(rec => ({
            movie: movieMap[rec.movieId],
            predictedRating: rec.predictedRating,
        }));

        res.json(detailedRecommendations);
    } catch (error) {
        console.error('Get my recommendations error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
