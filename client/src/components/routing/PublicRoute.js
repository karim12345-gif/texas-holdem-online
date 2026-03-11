import React from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "../../constants/routes";

/**
 * PublicRoute
 * Authenticated users are sent straight to /play so they don't see
 * login/register/landing pages they no longer need.
 */
const PublicRoute = ({ children }) => {
  try {
    const token = localStorage.getItem("token");
    if (token) return <Navigate to={ROUTES.PLAY} replace />;
  } catch {}
  return children;
};

export default PublicRoute;
