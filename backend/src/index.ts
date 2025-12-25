/**
 * Movie Recommendation System - Express Server
 */

import express from 'express';
import cors from 'cors';

// Import routes
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import movieRoutes from './routes/movie.routes.js';
import ratingRoutes from './routes/rating.routes.js';
import recommendRoutes from './routes/recommend.routes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Movie Recommendation API is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/recommend', recommendRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🎬 Movie Recommendation API running on http://localhost:${PORT}`);
    console.log(`📚 API Endpoints:`);
    console.log(`   - POST /api/auth/register`);
    console.log(`   - POST /api/auth/login`);
    console.log(`   - GET  /api/movies`);
    console.log(`   - GET  /api/ratings`);
    console.log(`   - GET  /api/recommend/similarity`);
    console.log(`   - GET  /api/recommend/predictions`);
    console.log(`   - GET  /api/recommend/:userId`);
});

export default app;
