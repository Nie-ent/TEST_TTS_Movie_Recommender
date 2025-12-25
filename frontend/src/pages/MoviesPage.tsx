import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { moviesApi, ratingsApi } from '../services/api';

interface Movie {
    id: number;
    title: string;
    genre: string | null;
    year: number | null;
    ratingCount: number;
    averageRating: number | null;
}

export default function MoviesPage() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const [movies, setMovies] = useState<Movie[]>([]);
    const [myRatings, setMyRatings] = useState<Map<number, number>>(new Map());
    const [loading, setLoading] = useState(true);
    const [ratingLoading, setRatingLoading] = useState<number | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [moviesRes, ratingsRes] = await Promise.all([
                moviesApi.getAll(),
                ratingsApi.getMy(),
            ]);
            setMovies(moviesRes.data);

            const ratingsMap = new Map<number, number>();
            ratingsRes.data.forEach((r: { movie: { id: number }; score: number }) => {
                ratingsMap.set(r.movie.id, r.score);
            });
            setMyRatings(ratingsMap);
        } catch (err) {
            console.error('Failed to load movies:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleRate = async (movieId: number, score: number) => {
        setRatingLoading(movieId);
        try {
            await ratingsApi.create({ movieId, score });
            setMyRatings((prev) => new Map(prev).set(movieId, score));
        } catch (err) {
            console.error('Failed to rate movie:', err);
        } finally {
            setRatingLoading(null);
        }
    };

    return (
        <div className="min-h-screen bg-base-200">
            {/* Navbar */}
            <div className="navbar bg-base-100 shadow-lg">
                <div className="flex-1">
                    <Link to="/dashboard" className="btn btn-ghost text-xl">
                        🎬 Movie Recommender
                    </Link>
                </div>
                <div className="flex-none gap-2">
                    <Link to="/dashboard" className="btn btn-ghost">
                        Dashboard
                    </Link>
                    <div className="dropdown dropdown-end">
                        <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar placeholder">
                            <div className="bg-primary text-primary-content rounded-full w-10">
                                <span>{user?.name?.charAt(0).toUpperCase()}</span>
                            </div>
                        </div>
                        <ul
                            tabIndex={0}
                            className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52"
                        >
                            <li className="menu-title">
                                <span>{user?.name}</span>
                            </li>
                            <li>
                                <button onClick={logout}>Logout</button>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-8">🎥 All Movies</h1>
                <p className="text-base-content/60 mb-8">
                    Rate movies to get personalized recommendations. Your ratings help us find movies you'll love!
                </p>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <span className="loading loading-spinner loading-lg text-primary"></span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {movies.map((movie) => (
                            <div key={movie.id} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
                                <div className="card-body">
                                    <h2 className="card-title text-lg">{movie.title}</h2>
                                    <div className="flex gap-2 flex-wrap">
                                        {movie.genre && (
                                            <span className="badge badge-outline badge-primary">{movie.genre}</span>
                                        )}
                                        {movie.year && (
                                            <span className="badge badge-outline badge-secondary">{movie.year}</span>
                                        )}
                                    </div>

                                    <div className="mt-4">
                                        <div className="flex items-center gap-2 text-sm text-base-content/60 mb-2">
                                            <span>⭐ Avg: {movie.averageRating?.toFixed(1) || 'N/A'}</span>
                                            <span>({movie.ratingCount} ratings)</span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="text-sm">Your rating:</span>
                                            <div className="rating rating-md">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <input
                                                        key={star}
                                                        type="radio"
                                                        name={`rating-${movie.id}`}
                                                        className={`mask mask-star-2 ${myRatings.get(movie.id) === star ? 'bg-warning' : 'bg-warning/30'
                                                            }`}
                                                        checked={myRatings.get(movie.id) === star}
                                                        onChange={() => handleRate(movie.id, star)}
                                                        disabled={ratingLoading === movie.id}
                                                    />
                                                ))}
                                            </div>
                                            {ratingLoading === movie.id && (
                                                <span className="loading loading-spinner loading-sm"></span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
