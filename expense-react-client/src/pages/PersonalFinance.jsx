import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { serverEndpoint } from "../config/appConfig";
import PersonalExpenseSummary from "../components/PersonalExpenseSummary";
import { EXPENSE_CATEGORIES } from "../constants/expenseCategories";

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

const emptyForm = {
    title: "",
    amount: "",
    category: "Other",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
};

function PersonalFinance() {
    const now = new Date();
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());

    const [expenses, setExpenses] = useState([]);
    const [summary, setSummary] = useState({ total: 0, count: 0, byCategory: [] });
    // Seeded from the local list so the dropdown is never empty; the request
    // below refreshes it from the API when that succeeds.
    const [categories, setCategories] = useState(EXPENSE_CATEGORIES);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 8;

    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState(null);

    const fetchData = useCallback(async (page) => {
        try {
            const params = `month=${month}&year=${year}`;
            const [listResponse, summaryResponse] = await Promise.all([
                axios.get(
                    `${serverEndpoint}/personal-expenses?${params}&page=${page}&limit=${limit}`,
                    { withCredentials: true }
                ),
                axios.get(
                    `${serverEndpoint}/personal-expenses/summary?${params}`,
                    { withCredentials: true }
                ),
            ]);

            setExpenses(listResponse.data.expenses ?? []);
            setTotalPages(listResponse.data.pagination?.totalPages ?? 1);
            setSummary(summaryResponse.data);
        } catch (error) {
            console.log(error);
            setErrors({ message: "Unable to load your expenses, please try again" });
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => {
        fetchData(currentPage);
    }, [fetchData, currentPage]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await axios.get(
                    `${serverEndpoint}/personal-expenses/categories`,
                    { withCredentials: true }
                );
                if (response.data.categories?.length) {
                    setCategories(response.data.categories);
                }
            } catch (error) {
                // Not fatal: the locally seeded list keeps the form usable.
                console.log(error);
            }
        };
        fetchCategories();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const validate = () => {
        const newErrors = {};

        if (formData.title.trim().length === 0) {
            newErrors.title = "Title is required";
        }

        if (Number(formData.amount) <= 0 || isNaN(Number(formData.amount))) {
            newErrors.amount = "Enter an amount greater than zero";
        }

        if (!formData.date) {
            newErrors.date = "Date is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const resetForm = () => {
        setFormData(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);

        if (!validate()) return;

        setSaving(true);
        try {
            const body = {
                title: formData.title,
                amount: Number(formData.amount),
                category: formData.category,
                date: formData.date,
                notes: formData.notes,
            };

            if (editingId) {
                await axios.put(
                    `${serverEndpoint}/personal-expenses/${editingId}`,
                    body,
                    { withCredentials: true }
                );
                setMessage("Expense updated");
            } else {
                await axios.post(
                    `${serverEndpoint}/personal-expenses`,
                    body,
                    { withCredentials: true }
                );
                setMessage("Expense recorded");
            }

            resetForm();
            // A new entry may not belong on the current page, so go back to the first.
            if (currentPage === 1) {
                fetchData(1);
            } else {
                setCurrentPage(1);
            }
        } catch (error) {
            console.log(error);
            setErrors({
                message:
                    error?.response?.data?.message ||
                    "Unable to save the expense, please try again",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (expense) => {
        setEditingId(expense._id);
        setFormData({
            title: expense.title,
            amount: String(expense.amount),
            category: expense.category,
            date: new Date(expense.date).toISOString().slice(0, 10),
            notes: expense.notes ?? "",
        });
        setErrors({});
    };

    const handleDelete = async (expenseId) => {
        setMessage(null);
        try {
            await axios.delete(
                `${serverEndpoint}/personal-expenses/${expenseId}`,
                { withCredentials: true }
            );
            setMessage("Expense deleted");
            if (editingId === expenseId) resetForm();
            fetchData(currentPage);
        } catch (error) {
            console.log(error);
            setErrors({ message: "Unable to delete the expense" });
        }
    };

    const yearOptions = [];
    for (let y = now.getFullYear(); y >= now.getFullYear() - 5; y--) {
        yearOptions.push(y);
    }

    return (
        <div className="container py-5 px-4 px-md-5">
            <div className="row align-items-center mb-4">
                <div className="col-md-7 text-center text-md-start mb-3 mb-md-0">
                    <h2 className="fw-bold text-dark display-6">
                        Personal <span className="text-primary">Finance</span>
                    </h2>
                    <p className="text-muted mb-0">
                        Track your own spending, separate from any shared group.
                    </p>
                </div>

                <div className="col-md-5">
                    <div className="d-flex gap-2 justify-content-center justify-content-md-end">
                        <select
                            className="form-select form-select-sm rounded-pill w-auto"
                            value={month}
                            onChange={(e) => {
                                setMonth(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                        >
                            {MONTHS.map((name, index) => (
                                <option key={name} value={index + 1}>{name}</option>
                            ))}
                        </select>

                        <select
                            className="form-select form-select-sm rounded-pill w-auto"
                            value={year}
                            onChange={(e) => {
                                setYear(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                        >
                            {yearOptions.map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {errors.message && (
                <div className="alert alert-danger" role="alert">{errors.message}</div>
            )}

            {message && (
                <div className="alert alert-success" role="alert">{message}</div>
            )}

            <PersonalExpenseSummary summary={summary} />

            <div className="row g-4 mt-1">
                {/* Add / edit form */}
                <div className="col-md-4">
                    <div className="card shadow-sm border-0 rounded-4">
                        <div className="card-header bg-white border-0 pt-3">
                            <h5 className="fw-bold mb-0">
                                {editingId ? "Edit Expense" : "Add Expense"}
                            </h5>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-secondary">
                                        Title
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="e.g., Groceries"
                                        className={`form-control ${errors.title ? "is-invalid" : ""}`}
                                        value={formData.title}
                                        onChange={handleChange}
                                    />
                                    {errors.title && (
                                        <div className="invalid-feedback">{errors.title}</div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-secondary">
                                        Amount (INR)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="amount"
                                        placeholder="0.00"
                                        className={`form-control ${errors.amount ? "is-invalid" : ""}`}
                                        value={formData.amount}
                                        onChange={handleChange}
                                    />
                                    {errors.amount && (
                                        <div className="invalid-feedback">{errors.amount}</div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-secondary">
                                        Category
                                    </label>
                                    <select
                                        name="category"
                                        className="form-select"
                                        value={formData.category}
                                        onChange={handleChange}
                                    >
                                        {categories.map((category) => (
                                            <option key={category} value={category}>
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-secondary">
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        className={`form-control ${errors.date ? "is-invalid" : ""}`}
                                        value={formData.date}
                                        onChange={handleChange}
                                    />
                                    {errors.date && (
                                        <div className="invalid-feedback">{errors.date}</div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-secondary">
                                        Notes
                                    </label>
                                    <textarea
                                        rows="2"
                                        name="notes"
                                        className="form-control"
                                        value={formData.notes}
                                        onChange={handleChange}
                                    />
                                </div>

                                <button
                                    className="btn btn-primary w-100 rounded-pill fw-bold"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : editingId ? "Update" : "Add Expense"}
                                </button>

                                {editingId && (
                                    <button
                                        type="button"
                                        className="btn btn-link w-100 text-muted"
                                        onClick={resetForm}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </form>
                        </div>
                    </div>
                </div>

                {/* Expense list */}
                <div className="col-md-8">
                    <div className="card shadow-sm border-0 rounded-4">
                        <div className="card-header bg-white border-0 pt-3">
                            <h5 className="fw-bold mb-0">
                                {MONTHS[month - 1]} {year}
                            </h5>
                        </div>
                        <div className="card-body p-0">
                            {loading ? (
                                <div className="p-5 text-center">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                </div>
                            ) : expenses.length === 0 ? (
                                <div className="p-5 text-center text-muted">
                                    <i className="bi bi-wallet2 d-block mb-3" style={{ fontSize: "2.5rem" }}></i>
                                    No expenses recorded for this month yet.
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Date</th>
                                                <th>Title</th>
                                                <th>Category</th>
                                                <th className="text-end">Amount</th>
                                                <th className="text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {expenses.map((expense) => (
                                                <tr key={expense._id}>
                                                    <td className="text-muted small">
                                                        {new Date(expense.date).toLocaleDateString()}
                                                    </td>
                                                    <td>
                                                        <div className="fw-medium">{expense.title}</div>
                                                        {expense.notes && (
                                                            <div className="small text-muted">
                                                                {expense.notes}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <span className="badge bg-primary bg-opacity-10 text-primary">
                                                            {expense.category}
                                                        </span>
                                                    </td>
                                                    <td className="text-end fw-bold">
                                                        ₹{expense.amount.toFixed(2)}
                                                    </td>
                                                    <td className="text-end">
                                                        <button
                                                            className="btn btn-link btn-sm text-primary"
                                                            onClick={() => handleEdit(expense)}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            className="btn btn-link btn-sm text-danger"
                                                            onClick={() => handleDelete(expense._id)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {totalPages > 1 && (
                            <div className="card-footer bg-white border-0 d-flex justify-content-center">
                                <ul className="pagination pagination-sm mb-0">
                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(currentPage - 1)}
                                        >
                                            &laquo;
                                        </button>
                                    </li>
                                    {[...Array(totalPages)].map((num, index) => (
                                        <li
                                            key={index + 1}
                                            className={`page-item ${currentPage === index + 1 ? "active" : ""}`}
                                        >
                                            <button
                                                className="page-link"
                                                onClick={() => setCurrentPage(index + 1)}
                                            >
                                                {index + 1}
                                            </button>
                                        </li>
                                    ))}
                                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(currentPage + 1)}
                                        >
                                            &raquo;
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PersonalFinance;
