import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_HOME = {
  PROJECT_OWNER: "/ownerdashboard",
  ASSIGNEE: "/assigneedashboard",
};

function ProtectedRoute({ children, allowedRoles }) {
  const { user, authReady } = useAuth();

  // Wait for auth to restore from localStorage before making any decision
  if (!authReady) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect the user to their own dashboard instead of showing an error
    const home = ROLE_HOME[user.role] || "/login";
    return <Navigate to={home} replace />;
  }

  // If used as a layout route (nested routes), render Outlet
  // If used with children directly, render children
  return children ?? <Outlet />;
}

export default ProtectedRoute;