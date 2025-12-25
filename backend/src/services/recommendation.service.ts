/**
 * Recommendation Service - FR3: Movie Recommendation
 * Generates sorted list of recommended movies for users
 */

import { Predictions, AllPredictions } from './prediction.service.js';

export interface Recommendation {
    movieId: number;
    predictedRating: number;
}

export interface UserRecommendations {
    [userId: number]: Recommendation[];
}

/**
 * Get top N recommended movies for a user
 */
export function getTopRecommendations(
    predictions: Predictions,
    topN: number = 5
): Recommendation[] {
    const movieList: Recommendation[] = Object.entries(predictions).map(
        ([movieId, rating]) => ({
            movieId: Number(movieId),
            predictedRating: rating,
        })
    );

    // Sort by predicted rating (descending)
    movieList.sort((a, b) => b.predictedRating - a.predictedRating);

    // Return top N
    return movieList.slice(0, topN);
}

/**
 * Get recommendations for all users
 */
export function getAllRecommendations(
    allPredictions: AllPredictions,
    topN: number = 5
): UserRecommendations {
    const recommendations: UserRecommendations = {};

    for (const userId of Object.keys(allPredictions).map(Number)) {
        recommendations[userId] = getTopRecommendations(
            allPredictions[userId],
            topN
        );
    }

    return recommendations;
}
