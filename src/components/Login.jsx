
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/login/",
        {
          username: username.trim(),
          password: password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = response.data;

      console.log("LOGIN RESPONSE:", data);

      if (!data.access || !data.refresh) {
        setError("Login response is missing access or refresh token.");
        return;
      }

      const role = String(data.role || "")
        .trim()
        .toLowerCase();

      if (!role) {
        setError(
          "Login successful, but role is missing in backend response."
        );
        return;
      }

      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
      localStorage.setItem("role", role);
      localStorage.setItem(
        "username",
        data.username || username.trim()
      );

      console.log("Logged-in role:", role);

      switch (role) {
        case "admin":
          navigate("/admin-dashboard", { replace: true });
          break;

        case "doctor":
          navigate("/doctor-dashboard", { replace: true });
          break;

        case "receptionist":
          navigate("/reception-dashboard", { replace: true });
          break;

        case "pharmacist":
          navigate("/pharmacy-dashboard", { replace: true });
          break;

        default:
          setError("Invalid user role: " + role);
          break;
      }
    } catch (err) {
      console.error("LOGIN STATUS:", err.response?.status);
      console.error("LOGIN RESPONSE:", err.response?.data);
      console.error("LOGIN ERROR:", err.message);

      const responseData = err.response?.data;

      if (responseData) {
        if (responseData.detail) {
          setError(responseData.detail);
        } else {
          setError(JSON.stringify(responseData));
        }
      } else {
        setError(
          "Cannot connect to server. Please check whether Django server is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigate("/forgot-password");
  };

  return (
    <div className="login-page">

      <div className="curve curve-top-right"></div>
      <div className="curve curve-bottom-left"></div>

      <div className="ecg-line">
        <svg
          viewBox="0 0 300 80"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="
              M0 42
              H105
              L120 42
              L132 30
              L143 62
              L154 8
              L166 57
              L177 32
              L190 42
              H300
            "
          />
        </svg>
      </div>

      <div className="login-wrapper">

        <div className="brand-section">

          <div className="hospital-logo">
            ✚
          </div>

          <h1>Medicare</h1>
          <p>Hospital Management</p>

        </div>

        <div className="login-card">

          <div className="login-heading">
            <h2>
              Welcome <span>Back</span>
            </h2>

            <p>Log in to continue to your account</p>
          </div>

          <form onSubmit={handleLogin}>

            {/* Username */}
            <div className="input-box">

              <svg
                className="input-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="8" r="4" />

                <path
                  d="
                    M4 21
                    C4.8 16.8 7.5 14.5 12 14.5
                    C16.5 14.5 19.2 16.8 20 21
                  "
                />
              </svg>

              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />

            </div>

            {/* Password */}
            <div className="input-box">

              <svg
                className="input-icon lock-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="5"
                  y="10"
                  width="14"
                  height="11"
                  rx="2"
                />

                <path
                  d="
                    M8 10
                    V7
                    C8 4.8 9.8 3 12 3
                    C14.2 3 16 4.8 16 7
                    V10
                  "
                />

                <circle cx="12" cy="15.5" r="1" />
              </svg>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <svg
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="
                        M2 12
                        S5.5 5 12 5
                        S22 12 22 12
                        S18.5 19 12 19
                        S2 12 2 12Z
                      "
                    />

                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M3 3L21 21" />

                    <path
                      d="
                        M10.6 5.3
                        C11.05 5.1 11.52 5 12 5
                        C18.5 5 22 12 22 12
                        A18 18 0 0 1 18.9 15.8
                      "
                    />

                    <path
                      d="
                        M6.2 6.3
                        C3.4 8.2 2 12 2 12
                        S5.5 19 12 19
                        C13.3 19 14.5 18.75 15.6 18.3
                      "
                    />
                  </svg>
                )}
              </button>

            </div>

            {/* Error */}
            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <span>Login</span>
                  <span className="login-arrow">→</span>
                </>
              )}
            </button>

            {/* Forgot Password */}
            <button
              type="button"
              className="forgot-password"
              onClick={handleForgotPassword}
            >
              Forgot Password?
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
