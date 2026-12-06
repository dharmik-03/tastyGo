import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

// Restricts routes to logged-in users and optional allowed roles (e.g. ["admin"])
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.Role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
