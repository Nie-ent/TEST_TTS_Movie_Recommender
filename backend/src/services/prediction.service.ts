/**
 * Prediction Service - FR2: Predicted Rating Calculation
 * Predicts ratings for unwatched movies using weighted average
 */

import { RatingsData, SimilarityMatrix } from './similarity.service.js';

export interface Predictions {
    [movieId: number]: number;
}

export interface AllPredictions {
    [userId: number]: Predictions;
}

/**
 * Get all unique movie IDs from the dataset
 */
export function getAllMovieIds(allRatings: RatingsData): number[] {
    const movieSet = new Set<number>();
    for (const userId of Object.keys(allRatings)) {
        for (const movieId of Object.keys(allRatings[Number(userId)])) {
            movieSet.add(Number(movieId));
        }
    }
    return Array.from(movieSet).sort((a, b) => a - b);
}

/**
 * Get movies that a user has NOT rated
 */
export function getUnwatchedMovies(
    targetUserId: number,
    allRatings: RatingsData
): number[] {
    const allMovies = getAllMovieIds(allRatings);
    const watchedMovies = new Set(
        Object.keys(allRatings[targetUserId] || {}).map(Number)
    );
    return allMovies.filter(movieId => !watchedMovies.has(movieId));
}

/**
 * Predict rating for a specific movie using weighted average
 * Formula: predicted = Σ(similarity × rating) / Σ(similarity)
 */
export function predictRating(
    targetUserId: number,
    movieId: number,
    allRatings: RatingsData,
    similarityMatrix: SimilarityMatrix
): number | null {
    let weightedSum = 0;
    let similaritySum = 0;

    for (const otherUserId of Object.keys(allRatings).map(Number)) {
        if (otherUserId === targetUserId) continue;

        const rating = allRatings[otherUserId][movieId];
        if (rating !== undefined) {
            const similarity = similarityMatrix[targetUserId]?.[otherUserId] || 0;

            if (similarity > 0) {
                weightedSum += similarity * rating;
                similaritySum += similarity;
            }
        }
    }

    if (similaritySum === 0) {
        return null;
    }

    return weightedSum / similaritySum;
}

/**
 * Get all predictions for a target user's unwatched movies
 */
export function getPredictionsForUser(
    targetUserId: number,
    allRatings: RatingsData,
    similarityMatrix: SimilarityMatrix
): Predictions {
    const unwatchedMovies = getUnwatchedMovies(targetUserId, allRatings);
    const predictions: Predictions = {};

    for (const movieId of unwatchedMovies) {
        const predicted = predictRating(
            targetUserId,
            movieId,
            allRatings,
            similarityMatrix
        );
        if (predicted !== null) {
            predictions[movieId] = predicted;
        }
    }

    return predictions;
}

/**
 * Get predictions for all users
 */
export function getAllPredictions(
    allRatings: RatingsData,
    similarityMatrix: SimilarityMatrix
): AllPredictions {
    const allPredictions: AllPredictions = {};

    for (const userId of Object.keys(allRatings).map(Number)) {
        allPredictions[userId] = getPredictionsForUser(
            userId,
            allRatings,
            similarityMatrix
        );
    }

    return allPredictions;
}
