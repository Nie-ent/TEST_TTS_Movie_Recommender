import { create } from 'zustand';

interface Movie {
    id: number;
    title: string;
    genre: string | null;
    year: number | null;
    poster: string | null;
    ratingCount: number;
    averageRating: number | null;
}

interface Recommendation {
    movie: {
        id: number;
        title: string;
        genre: string | null;
        year: number | null;
        poster: string | null;
    };
    predictedRating: number;
}

interface SimilarityData {
    matrix: { [userId: number]: { [otherUserId: number]: number } };
    users: { [userId: number]: string };
}

interface PredictionsData {
    predictions: { [userId: number]: { [movieId: number]: number } };
    movies: { [movieId: number]: string };
    users: { [userId: number]: string };
}

interface RecommendState {
    movies: Movie[];
    recommendations: Recommendation[];
    similarity: SimilarityData | null;
    predictions: PredictionsData | null;
    loading: boolean;
    error: string | null;
    setMovies: (movies: Movie[]) => void;
    setRecommendations: (recs: Recommendation[]) => void;
    setSimilarity: (data: SimilarityData) => void;
    setPredictions: (data: PredictionsData) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const useRecommendStore = create<RecommendState>((set) => ({
    movies: [],
    recommendations: [],
    similarity: null,
    predictions: null,
    loading: false,
    error: null,
    setMovies: (movies) => set({ movies }),
    setRecommendations: (recommendations) => set({ recommendations }),
    setSimilarity: (similarity) => set({ similarity }),
    setPredictions: (predictions) => set({ predictions }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
}));
