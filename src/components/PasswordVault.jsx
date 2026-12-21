
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./PasswordVault.css";

const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

function PasswordVault() {
  const navigate = useNavigate();

  const [vaults, setVaults] = useState([]);
  const [title, setTitle] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [revealed, setRevealed] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("access")}`,
    "Content-Type": "application/json",
  });

  const getErrorMessage = (error) => {
    const data = error.response?.data;
    if (typeof data === "string") return data;
    if (data) return JSON.stringify(data);
    return error.message || "Something went wrong";
  };

  // Load passwords
  const fetchVaults = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const token = localStorage.getItem("access");

      if (!token) {
        throw new Error("Login session missing. Please login again.");
      }

      const response = await axios.get(
        `${API_BASE_URL}/password-vault/`,
        { headers: getHeaders() }
      );

      const data = response.data;

      setVaults(
        Array.isArray(data)
          ? data
          : Array.isArray(data.results)
            ? data.results
            : []
      );
    } catch (error) {
      console.error("VAULT LOAD ERROR:", error.response?.data || error);
      setVaults([]);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVaults();
  }, [fetchVaults]);

  // Save password
  const addPassword = async (e) => {
    e.preventDefault();

    if (!title.trim() || !username.trim() || !password) {
      setErrorMessage("Please fill all fields.");
      return;
    }

    setSaving(true);
    setErrorMessage("");

    try {
      await axios.post(
        `${API_BASE_URL}/password-vault/`,
        {
          title: title.trim(),
          username: username.trim(),
          password,
        },
        { headers: getHeaders() }
      );

      setTitle("");
      setUsername("");
      setPassword("");
      setRevealed({});

      await fetchVaults();
      alert("Password saved successfully!");
    } catch (error) {
      console.error("SAVE ERROR:", error.response?.data || error);
      setErrorMessage("Password save failed: " + getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  // Show password
  const revealPassword = async (id) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/password-vault/${id}/reveal/`,
        {},
        { headers: getHeaders() }
      );

      setRevealed((prev) => ({
        ...prev,
        [id]: response.data.password,
      }));
    } catch (error) {
      console.error("REVEAL ERROR:", error.response?.data || error);
      setErrorMessage("Password reveal failed: " + getErrorMessage(error));
    }
  };

  // Hide password
  const hidePassword = (id) => {
    setRevealed((prev) => ({
      ...prev,
      [id]: null,
    }));
  };

  // Delete password
  const deletePassword = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this password?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_BASE_URL}/password-vault/${id}/`,
        { headers: getHeaders() }
      );

      setVaults((prev) => prev.filter((item) => item.id !== id));

      setRevealed((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    } catch (error) {
      console.error("DELETE ERROR:", error.response?.data || error);
      setErrorMessage("Delete failed: " + getErrorMessage(error));
    }
  };

  return (
    <div className="password-vault-page">
      <div className="vault-container">

        {/* Header */}
        <header className="vault-header">
          <div className="vault-brand">
            <div className="vault-logo">🔐</div>
            <div>
              <h1>Password Vault</h1>
              <p>Hospital ERP · Secure Password Management</p>
            </div>
          </div>

          <button
            type="button"
            className="dashboard-btn"
            onClick={() => navigate("/admin-dashboard")}
          >
            ← Admin Dashboard
          </button>
        </header>

        {/* Error */}
        {errorMessage && (
          <div className="vault-error">
            <span>⚠</span>
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage("")}
              aria-label="Close error"
            >
              ×
            </button>
          </div>
        )}

        {/* Add Password */}
        <section className="vault-form-card">
          <div className="section-heading">
            <div>
              <span className="section-tag">SECURE STORAGE</span>
              <h2>Add New Password</h2>
              <p>Save website and application login details.</p>
            </div>
            <div className="heading-icon">＋</div>
          </div>

          <form onSubmit={addPassword} className="vault-form">
            <div className="form-field">
              <label>Website / Application Name</label>
              <input
                type="text"
                placeholder="Example: Gmail, Facebook, Hospital ERP"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Username / Email</label>
              <input
                type="text"
                placeholder="Enter username or email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="save-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "＋ Save Password"}
            </button>
          </form>
        </section>

        {/* Saved Passwords */}
        <section className="vault-list-section">
          <div className="list-heading">
            <div>
              <span className="section-tag">YOUR RECORDS</span>
              <h2>Saved Passwords</h2>
              <p>
                {vaults.length} saved{" "}
                {vaults.length === 1 ? "account" : "accounts"}
              </p>
            </div>

            <button
              type="button"
              className="refresh-btn"
              onClick={fetchVaults}
              disabled={loading}
            >
              ↻ {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="vault-empty">
              <div className="loading-spinner"></div>
              <p>Loading saved passwords...</p>
            </div>
          ) : vaults.length === 0 ? (
            <div className="vault-empty">
              <div className="empty-icon">🔒</div>
              <h3>No Passwords Found</h3>
              <p>
                Your saved login details will appear here after you add them.
              </p>
            </div>
          ) : (
            <div className="vault-grid">
              {vaults.map((item) => (
                <article className="vault-item" key={item.id}>
                  <div className="vault-item-top">
                    <div className="item-icon">🔑</div>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deletePassword(item.id)}
                      title="Delete password"
                      aria-label="Delete password"
                    >
                      🗑
                    </button>
                  </div>

                  <h3>{item.title}</h3>

                  <div className="detail-row">
                    <span>Username</span>
                    <strong>{item.username}</strong>
                  </div>

                  <div className="detail-row password-row">
                    <span>Password</span>
                    <strong className="password-value">
                      {revealed[item.id] ?? "••••••••"}
                    </strong>
                  </div>

                  {revealed[item.id] ? (
                    <button
                      type="button"
                      className="hide-btn"
                      onClick={() => hidePassword(item.id)}
                    >
                      ◉ Hide Password
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="show-btn"
                      onClick={() => revealPassword(item.id)}
                    >
                      ◉ Show Password
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="vault-footer">
          🔐 Password Vault · Admin Access Only
        </footer>
      </div>
    </div>
  );
}

export default PasswordVault;
