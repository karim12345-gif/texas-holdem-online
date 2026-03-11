import { useState, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import globalContext from "../context/global/globalContext";
import setAuthToken from "../helpers/setAuthToken";
import config from "../clientConfig";
import { ROUTES } from "../constants/routes";

const getApiUrl = (path) => {
  const base = config.apiBaseUrl || "";
  return base ? `${base.replace(/\/$/, "")}/${path}` : `/${path}`;
};

/**
 * Returns a user-friendly error message.
 * Raw server/module crash messages are replaced with a generic fallback.
 */
const sanitizeError = (err, fallback) => {
  const status = err.response?.status;
  // 4xx errors from the API carry a meaningful message — pass them through
  if (status && status >= 400 && status < 500) {
    return (
      err.response?.data?.errors?.[0]?.msg ||
      err.response?.data?.message ||
      err.response?.data?.msg ||
      fallback
    );
  }
  // Everything else (5xx, network errors, crashes) → generic message
  return fallback;
};

/**
 * Custom hook for authentication operations
 * Provides login, register, and logout functionality
 */
export const useAuth = () => {
  const navigate = useNavigate();
  const { setUserName, setEmail, setId, setWalletAddress } =
    useContext(globalContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Handle successful authentication
   */
  const handleAuthSuccess = useCallback(
    (token, user) => {
      // Store token
      localStorage.setItem("token", token);
      setAuthToken(token);

      // Update global state
      setUserName(user.name);
      setEmail(user.email);
      setId(user.id);
      setWalletAddress(user.email || user.name);

      setError(null);
    },
    [setUserName, setEmail, setId, setWalletAddress],
  );

  /**
   * Login user
   */
  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      setError(null);

      try {
        const res = await axios.post(getApiUrl("api/auth"), {
          email,
          password,
        });

        const { token } = res.data;
        setAuthToken(token);

        // Get user data
        const userRes = await axios.get(getApiUrl("api/auth"), {
          headers: {
            "x-auth-token": token,
          },
        });

        handleAuthSuccess(token, userRes.data);

        // Persist for Play page in case context hasn't updated yet
        const userEmail = userRes.data?.email || userRes.data?.name;
        if (userEmail) {
          localStorage.setItem("playWalletAddress", userEmail);
        }

        Swal.fire({
          icon: "success",
          title: "Logged in!",
          text: "Welcome back.",
          timer: 1500,
          showConfirmButton: false,
          toast: true,
          position: "top-end",
        });

        return { success: true, walletAddress: userEmail };
      } catch (err) {
        const errorMsg = sanitizeError(
          err,
          "Invalid email or password. Please try again.",
        );
        setError(errorMsg);
        Swal.fire({ icon: "error", title: "Login Failed", text: errorMsg });
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [navigate, handleAuthSuccess],
  );

  /**
   * Register new user
   */
  const register = useCallback(
    async (name, email, password, password2) => {
      if (password !== password2) {
        const errorMsg = "Passwords do not match";
        setError(errorMsg);
        Swal.fire({
          icon: "error",
          title: "Password Mismatch",
          text: errorMsg,
        });
        return { success: false, error: errorMsg };
      }

      setLoading(true);
      setError(null);

      try {
        const res = await axios.post(getApiUrl("api/users"), {
          name,
          email,
          password,
        });

        const { token } = res.data;
        setAuthToken(token);

        // Get user data
        const userRes = await axios.get(getApiUrl("api/auth"), {
          headers: {
            "x-auth-token": token,
          },
        });

        handleAuthSuccess(token, userRes.data);

        const userEmail = userRes.data?.email || userRes.data?.name;
        if (userEmail) {
          localStorage.setItem("playWalletAddress", userEmail);
        }

        Swal.fire({
          icon: "success",
          title: "Account created!",
          text: "Welcome to the table.",
          timer: 1500,
          showConfirmButton: false,
          toast: true,
          position: "top-end",
        });

        return { success: true, walletAddress: userEmail };
      } catch (err) {
        const errorMsg = sanitizeError(
          err,
          "Registration failed. Please try again.",
        );
        setError(errorMsg);
        Swal.fire({
          icon: "error",
          title: "Registration Failed",
          text: errorMsg,
        });
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [navigate, handleAuthSuccess],
  );

  /**
   * Logout user
   */
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("playWalletAddress");
    setAuthToken(null);
    setUserName(null);
    setEmail(null);
    setId(null);
    setWalletAddress("");
    navigate(ROUTES.HOME);
  }, [navigate, setUserName, setEmail, setId, setWalletAddress]);

  return {
    login,
    register,
    logout,
    loading,
    error,
  };
};
