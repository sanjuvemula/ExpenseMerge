// Renders the month's totals plus a proportional breakdown by category.
// The bars are plain CSS widths, so no charting dependency is needed.
function PersonalExpenseSummary({ summary }) {
    const total = summary?.total ?? 0;
    const count = summary?.count ?? 0;
    const byCategory = summary?.byCategory ?? [];
    const topCategory = byCategory.length > 0 ? byCategory[0] : null;

    return (
        <div className="row g-3">
            <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                    <div className="card-body">
                        <p className="text-muted small fw-bold text-uppercase mb-1">
                            Total Spent
                        </p>
                        <h3 className="fw-bold mb-0">₹{total.toFixed(2)}</h3>
                    </div>
                </div>
            </div>

            <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                    <div className="card-body">
                        <p className="text-muted small fw-bold text-uppercase mb-1">
                            Transactions
                        </p>
                        <h3 className="fw-bold mb-0">{count}</h3>
                    </div>
                </div>
            </div>

            <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                    <div className="card-body">
                        <p className="text-muted small fw-bold text-uppercase mb-1">
                            Top Category
                        </p>
                        <h3 className="fw-bold mb-0">
                            {topCategory ? topCategory.category : "—"}
                        </h3>
                        {topCategory && (
                            <p className="text-muted small mb-0">
                                ₹{topCategory.total.toFixed(2)}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {byCategory.length > 0 && (
                <div className="col-12">
                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body">
                            <p className="text-muted small fw-bold text-uppercase mb-3">
                                Breakdown by Category
                            </p>
                            {byCategory.map((row) => {
                                // Guard against divide-by-zero on an empty month.
                                const percent = total > 0 ? (row.total / total) * 100 : 0;
                                return (
                                    <div className="mb-3" key={row.category}>
                                        <div className="d-flex justify-content-between small mb-1">
                                            <span className="fw-medium">{row.category}</span>
                                            <span className="text-muted">
                                                ₹{row.total.toFixed(2)} ({percent.toFixed(0)}%)
                                            </span>
                                        </div>
                                        <div className="progress" style={{ height: "8px" }}>
                                            <div
                                                className="progress-bar bg-primary"
                                                role="progressbar"
                                                style={{ width: `${percent}%` }}
                                                aria-valuenow={percent}
                                                aria-valuemin="0"
                                                aria-valuemax="100"
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PersonalExpenseSummary;
