import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

function UserHeader() {
    const user = useSelector((state) => state.userDetails);

    // These screens are admin-only, so don't advertise them to other roles.
    // Accounts created before roles existed default to admin.
    const isAdmin = (user?.role || "admin") === "admin";

    return (
        <nav className="navbar navbar-expand-lg bg-white sticky-top border-bottom shadow-sm py-2">
            <div className="container">
                {/* Brand Logo */}
                <Link
                    className="navbar-brand fw-bold fs-4 d-flex align-items-center"
                    to="/dashboard"
                >
                    <span className="text-primary">Merge</span>Money
                </Link>

                <button
                    className="navbar-toggler border-0 shadow-none"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#userNavbar"
                >
                    <span className="navbar-toggler-icon" />
                </button>

                <div className="collapse navbar-collapse" id="userNavbar">
                    {/* Primary App Navigation */}
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4">
                        <li className="nav-item">
                            <Link className="nav-link px-3" to="/dashboard">
                                <i className="bi bi-people me-1"></i> Groups
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link px-3" to="/personal-finance">
                                <i className="bi bi-wallet2 me-1"></i> Personal Finance
                            </Link>
                        </li>
                    </ul>

                    {/* User Profile Dropdown */}
                    <ul className="navbar-nav ms-auto align-items-center">
                        <li className="nav-item dropdown">
                            <Link
                                className="nav-link dropdown-toggle d-flex align-items-center bg-light rounded-pill px-3 py-1 border"
                                to="#"
                                role="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >
                                <div
                                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2 shadow-sm"
                                    style={{
                                        width: "28px",
                                        height: "28px",
                                        fontSize: "12px",
                                    }}
                                >
                                    {user?.name
                                        ? user.name.charAt(0).toUpperCase()
                                        : "U"}
                                </div>
                                <span className="text-dark fw-medium small">
                                    {user ? user.name : "Account"}
                                </span>
                            </Link>
                            <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-2 rounded-3">
                                <li
                                    className="px-3 py-2 border-bottom mb-1"
                                    style={{ minWidth: "200px" }}
                                >
                                    <p className="mb-0 small fw-bold text-dark">
                                        Signed in as
                                    </p>
                                    <p className="mb-0 small text-muted">
                                        {user?.email}
                                    </p>
                                </li>
                                {isAdmin && (
                                    <>
                                        <li>
                                            <Link
                                                className="dropdown-item py-2 fw-medium"
                                                to="/manage-users"
                                            >
                                                <i className="bi bi-person-check me-2"></i>{" "}
                                                Manage Users
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                className="dropdown-item py-2 fw-medium"
                                                to="/manage-payments"
                                            >
                                                <i className="bi bi-coin me-2"></i>{" "}
                                                Manage Credits
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                className="dropdown-item py-2 fw-medium"
                                                to="/manage-subscription"
                                            >
                                                <i className="bi bi-card-checklist me-2"></i>{" "}
                                                Manage Subscriptions
                                            </Link>
                                        </li>
                                        <hr className="m-0" />
                                    </>
                                )}
                                <li>
                                    <Link
                                        className="dropdown-item py-2 text-danger fw-medium"
                                        to="/logout"
                                    >
                                        <i className="bi bi-box-arrow-right me-2"></i>{" "}
                                        Sign Out
                                    </Link>
                                </li>
                            </ul>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default UserHeader;
