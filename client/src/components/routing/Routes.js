import React from "react";
import { Routes, Route } from "react-router-dom";
import Play from "../../pages/Play";
import NotFoundPage from "../../pages/NotFoundPage";
import ConnectWallet from "../../pages/ConnectWallet";
import Login from "../../pages/Login";
import Register from "../../pages/Register";
import { PrivateRoute, PublicRoute } from "./index";
import { ROUTES } from "../../constants/routes";

/**
 * Application Routes Component
 * - PrivateRoute: requires a valid token, else redirects to /login
 * - PublicRoute: if already authenticated, redirects to /play
 * Note: '/' (landing) is NOT guarded — Leave Table navigates here
 *       so authenticated users must be able to reach it.
 */
const AppRoutes = () => {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<ConnectWallet />} />
      <Route
        path={ROUTES.LOGIN}
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path={ROUTES.REGISTER}
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path={ROUTES.PLAY}
        element={
          <PrivateRoute>
            <Play />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
