import React from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "../../constants/routes";

/**
 * PrivateRoute
 * Renders children only when a JWT token is present in localStorage.
 * Redirects unauthenticated users to /login.
 */
const PrivateRoute = ({ children }) => {
  try {
    const token = localStorage.getItem("token");
    return token ? children : <Navigate to={ROUTES.LOGIN} replace />;
  } catch {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
};

export default PrivateRoute;
