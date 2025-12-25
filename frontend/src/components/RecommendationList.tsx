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

interface RecommendationListProps {
    recommendations: Recommendation[];
}

export default function RecommendationList({ recommendations }: RecommendationListProps) {
    if (recommendations.length === 0) {
        return (
            <div className="card bg-base-100 shadow-xl">
                <div className="card-body text-center">
                    <div className="text-6xl mb-4">🎬</div>
                    <h2 className="card-title justify-center text-2xl mb-2">No Recommendations Yet</h2>
                    <p className="text-base-content/60">
                        Rate some movies first, and we'll find personalized recommendations for you!
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
                <h2 className="card-title text-2xl mb-4">🎯 Recommended For You</h2>
                <p className="text-base-content/60 mb-6">
                    Based on your ratings and users with similar taste, we recommend these movies:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recommendations.map((rec, index) => (
                        <div
                            key={rec.movie.id}
                            className="card bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 hover:border-primary/50 transition-all"
                        >
                            <div className="card-body">
                                <div className="flex items-start gap-3">
                                    <div className="badge badge-primary badge-lg">#{index + 1}</div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-lg">{rec.movie.title}</h3>
                                        <div className="flex gap-2 flex-wrap mt-2">
                                            {rec.movie.genre && (
                                                <span className="badge badge-outline badge-sm">{rec.movie.genre}</span>
                                            )}
                                            {rec.movie.year && (
                                                <span className="badge badge-ghost badge-sm">{rec.movie.year}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between">
                                    <span className="text-sm text-base-content/60">Predicted Rating:</span>
                                    <div className="flex items-center gap-1">
                                        <span className="text-2xl">⭐</span>
                                        <span className="text-xl font-bold text-primary">
                                            {rec.predictedRating.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                {/* Star visualization */}
                                <div className="rating rating-sm mt-2 pointer-events-none">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <input
                                            key={star}
                                            type="radio"
                                            className={`mask mask-star-2 ${star <= Math.round(rec.predictedRating) ? 'bg-warning' : 'bg-warning/30'
                                                }`}
                                            checked={star === Math.round(rec.predictedRating)}
                                            readOnly
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
