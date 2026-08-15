import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ roles, children }) {
    const user = useSelector((state) => state.userDetails);
    // Accounts created before roles existed default to admin.
    const role = user?.role || "admin";
    return roles.includes(role) ? children : <Navigate to="/unauthorized-access" />;
}

export default ProtectedRoute;
