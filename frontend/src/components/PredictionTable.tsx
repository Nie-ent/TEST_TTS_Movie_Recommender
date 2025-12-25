interface PredictionTableProps {
    data: {
        predictions: { [userId: number]: { [movieId: number]: number } };
        movies: { [movieId: number]: string };
        users: { [userId: number]: string };
    };
}

export default function PredictionTable({ data }: PredictionTableProps) {
    const userIds = Object.keys(data.users).map(Number);
    const movieIds = Object.keys(data.movies).map(Number);

    const getPredictionColor = (value: number): string => {
        if (value >= 4.5) return 'text-success font-bold';
        if (value >= 4.0) return 'text-success';
        if (value >= 3.5) return 'text-info';
        if (value >= 3.0) return 'text-warning';
        return 'text-base-content/50';
    };

    return (
        <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
                <h2 className="card-title text-2xl mb-4">📊 Predicted Ratings Table</h2>
                <p className="text-base-content/60 mb-4">
                    These are predicted ratings for movies each user hasn't watched yet,
                    calculated using collaborative filtering.
                </p>

                <div className="overflow-x-auto">
                    <table className="table table-zebra">
                        <thead>
                            <tr>
                                <th className="bg-base-200">Movie</th>
                                {userIds.map((id) => (
                                    <th key={id} className="text-center bg-base-200">
                                        {data.users[id]}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {movieIds.map((movieId) => (
                                <tr key={movieId}>
                                    <th className="bg-base-200">{data.movies[movieId]}</th>
                                    {userIds.map((userId) => {
                                        const prediction = data.predictions[userId]?.[movieId];
                                        return (
                                            <td key={userId} className="text-center">
                                                {prediction !== undefined ? (
                                                    <span className={getPredictionColor(prediction)}>
                                                        ⭐ {prediction.toFixed(2)}
                                                    </span>
                                                ) : (
                                                    <span className="text-base-content/30">—</span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 text-sm text-base-content/60">
                    <p>
                        <strong>Note:</strong> "—" means the user has already rated this movie,
                        or there's not enough data to predict.
                    </p>
                </div>
            </div>
        </div>
    );
}
