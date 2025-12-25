import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useRecommendStore } from '../store/recommendStore';
import { recommendApi, moviesApi } from '../services/api';
import SimilarityMatrix from '../components/SimilarityMatrix';
import PredictionTable from '../components/PredictionTable';
import RecommendationList from '../components/RecommendationList';

export default function DashboardPage() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const {
        movies,
        similarity,
        predictions,
        recommendations,
        loading,
        setMovies,
        setSimilarity,
        setPredictions,
        setRecommendations,
        setLoading,
    } = useRecommendStore();

    const [activeTab, setActiveTab] = useState<'recommendations' | 'similarity' | 'predictions'>('recommendations');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [moviesRes, simRes, predRes, recRes] = await Promise.all([
                moviesApi.getAll(),
                recommendApi.getSimilarity(),
                recommendApi.getPredictions(),
                user ? recommendApi.getRecommendations(user.id) : Promise.resolve({ data: [] }),
            ]);
            setMovies(moviesRes.data);
            setSimilarity(simRes.data);
            setPredictions(predRes.data);
            setRecommendations(recRes.data);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setLoading(false);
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
                    <Link to="/movies" className="btn btn-ghost">
                        Movies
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
                {/* Stats */}
                <div className="stats shadow w-full mb-8">
                    <div className="stat">
                        <div className="stat-figure text-primary">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                className="inline-block w-8 h-8 stroke-current"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                />
                            </svg>
                        </div>
                        <div className="stat-title">Total Movies</div>
                        <div className="stat-value text-primary">{movies.length}</div>
                    </div>
                    <div className="stat">
                        <div className="stat-figure text-secondary">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                className="inline-block w-8 h-8 stroke-current"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M13 10V3L4 14h7v7l9-11h-7z"
                                />
                            </svg>
                        </div>
                        <div className="stat-title">Active Users</div>
                        <div className="stat-value text-secondary">
                            {similarity ? Object.keys(similarity.users).length : 0}
                        </div>
                    </div>
                    <div className="stat">
                        <div className="stat-figure text-accent">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                className="inline-block w-8 h-8 stroke-current"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                                />
                            </svg>
                        </div>
                        <div className="stat-title">Your Recommendations</div>
                        <div className="stat-value text-accent">{recommendations.length}</div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="tabs tabs-boxed mb-6">
                    <button
                        className={`tab ${activeTab === 'recommendations' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('recommendations')}
                    >
                        🎯 Recommendations
                    </button>
                    <button
                        className={`tab ${activeTab === 'similarity' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('similarity')}
                    >
                        👥 Similarity Matrix
                    </button>
                    <button
                        className={`tab ${activeTab === 'predictions' ? 'tab-active' : ''}`}
                        onClick={() => setActiveTab('predictions')}
                    >
                        📊 Prediction Table
                    </button>
                </div>

                {/* Tab Content */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <span className="loading loading-spinner loading-lg text-primary"></span>
                    </div>
                ) : (
                    <>
                        {activeTab === 'recommendations' && (
                            <RecommendationList recommendations={recommendations} />
                        )}
                        {activeTab === 'similarity' && similarity && (
                            <SimilarityMatrix data={similarity} />
                        )}
                        {activeTab === 'predictions' && predictions && (
                            <PredictionTable data={predictions} />
                        )}
                    </>
                )}

                {/* Refresh Button */}
                <div className="mt-8 text-center">
                    <button onClick={loadData} className="btn btn-outline btn-primary">
                        🔄 Refresh Data
                    </button>
                </div>
            </div>
        </div>
    );
}
