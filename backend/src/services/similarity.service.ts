/**
 * Similarity Service - FR1: User Similarity Calculation
 * Calculates similarity between users using Euclidean Distance
 */

export interface UserRatings {
    [movieId: number]: number;
}

export interface RatingsData {
    [userId: number]: UserRatings;
}

export interface SimilarityMatrix {
    [userId: number]: { [otherUserId: number]: number };
}

/**
 * Get common movies rated by both users
 */
export function getCommonMovies(ratingsA: UserRatings, ratingsB: UserRatings): number[] {
    const moviesA = Object.keys(ratingsA).map(Number);
    const moviesB = new Set(Object.keys(ratingsB).map(Number));
    return moviesA.filter(movieId => moviesB.has(movieId));
}

/**
 * Calculate Euclidean Distance between two users
 * Formula: d(u,v) = √Σ(r_u,i - r_v,i)²
 */
export function euclideanDistance(ratingsA: UserRatings, ratingsB: UserRatings): number {
    const commonMovies = getCommonMovies(ratingsA, ratingsB);

    if (commonMovies.length === 0) {
        return Infinity;
    }

    let sumSquaredDiff = 0;
    for (const movieId of commonMovies) {
        const diff = ratingsA[movieId] - ratingsB[movieId];
        sumSquaredDiff += diff * diff;
    }

    return Math.sqrt(sumSquaredDiff);
}

/**
 * Convert Euclidean Distance to Similarity Score
 * Formula: similarity = 1 / (1 + distance)
 * Returns value between 0-1 (higher = more similar)
 */
export function calculateSimilarity(ratingsA: UserRatings, ratingsB: UserRatings): number {
    const distance = euclideanDistance(ratingsA, ratingsB);

    if (distance === Infinity) {
        return 0;
    }

    return 1 / (1 + distance);
}

/**
 * Build complete similarity matrix for all users
 */
export function buildSimilarityMatrix(allRatings: RatingsData): SimilarityMatrix {
    const userIds = Object.keys(allRatings).map(Number);
    const matrix: SimilarityMatrix = {};

    for (const userA of userIds) {
        matrix[userA] = {};
        for (const userB of userIds) {
            if (userA === userB) {
                matrix[userA][userB] = 1.0;
            } else {
                matrix[userA][userB] = calculateSimilarity(
                    allRatings[userA],
                    allRatings[userB]
                );
            }
        }
    }

    return matrix;
}
