interface SimilarityMatrixProps {
    data: {
        matrix: { [userId: number]: { [otherUserId: number]: number } };
        users: { [userId: number]: string };
    };
}

export default function SimilarityMatrix({ data }: SimilarityMatrixProps) {
    const userIds = Object.keys(data.users).map(Number);

    const getSimilarityColor = (value: number): string => {
        if (value >= 0.8) return 'bg-success text-success-content';
        if (value >= 0.5) return 'bg-warning text-warning-content';
        if (value >= 0.3) return 'bg-info text-info-content';
        if (value > 0) return 'bg-base-300';
        return 'bg-base-200 text-base-content/30';
    };

    return (
        <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
                <h2 className="card-title text-2xl mb-4">👥 User Similarity Matrix</h2>
                <p className="text-base-content/60 mb-4">
                    This matrix shows how similar each user's taste is to others.
                    Higher values (green) mean more similar preferences.
                </p>

                <div className="overflow-x-auto">
                    <table className="table table-zebra">
                        <thead>
                            <tr>
                                <th className="bg-base-200"></th>
                                {userIds.map((id) => (
                                    <th key={id} className="text-center bg-base-200">
                                        {data.users[id]}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {userIds.map((rowId) => (
                                <tr key={rowId}>
                                    <th className="bg-base-200 font-bold">{data.users[rowId]}</th>
                                    {userIds.map((colId) => {
                                        const similarity = data.matrix[rowId]?.[colId] ?? 0;
                                        const isself = rowId === colId;
                                        return (
                                            <td
                                                key={colId}
                                                className={`text-center font-mono text-sm ${isself ? 'bg-primary text-primary-content' : getSimilarityColor(similarity)
                                                    }`}
                                            >
                                                {similarity.toFixed(2)}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 flex gap-4 flex-wrap text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-success rounded"></div>
                        <span>Very Similar (≥0.8)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-warning rounded"></div>
                        <span>Similar (≥0.5)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-info rounded"></div>
                        <span>Somewhat Similar (≥0.3)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-base-300 rounded"></div>
                        <span>Low Similarity</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
