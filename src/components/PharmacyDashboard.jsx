import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./PharmacyDashboard.css";

const API_BASE = "http://127.0.0.1:8000/api";

function PharmacyDashboard() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // TOKEN
  const getToken = useCallback(() => {
    return (
      localStorage.getItem("access") ||
      localStorage.getItem("access_token")
    );
  }, []);

  // LOGOUT
  const handleLogout = () => {
    [
      "access",
      "access_token",
      "refresh",
      "refresh_token",
      "role",
      "username",
    ].forEach((key) => localStorage.removeItem(key));

    navigate("/", { replace: true });
  };

  // LOAD MEDICINES
  const loadMedicines = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API_BASE}/medicine-list/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;

      const medicineData = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
        ? data.results
        : [];

      setMedicines(medicineData);
    } catch (err) {
      console.error(
        "Medicine Load Error:",
        err.response?.data || err
      );

      if (err.response?.status === 401) {
        [
          "access",
          "access_token",
          "refresh",
          "refresh_token",
          "role",
          "username",
        ].forEach((key) => localStorage.removeItem(key));

        navigate("/", { replace: true });
        return;
      }

      setError(
        err.response?.data?.detail ||
          err.response?.data?.error ||
          "Failed to load medicines. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, navigate]);

  useEffect(() => {
    loadMedicines();
  }, [loadMedicines]);

  // MEDICINE STATISTICS
  const totalMedicines = medicines.length;

  const lowStockMedicines = medicines.filter((medicine) => {
    const stock = Number(medicine.stock ?? 0);
    return stock > 0 && stock <= 10;
  }).length;

  const outOfStockMedicines = medicines.filter((medicine) => {
    return Number(medicine.stock ?? 0) <= 0;
  }).length;

  const availableMedicines = medicines.filter((medicine) => {
    return Number(medicine.stock ?? 0) > 10;
  }).length;

  // STOCK STATUS
  const getStockStatus = (stockValue) => {
    const stock = Number(stockValue ?? 0);

    if (stock <= 0) {
      return {
        label: "Out of Stock",
        className: "unavailable",
      };
    }

    if (stock <= 10) {
      return {
        label: "Low Stock",
        className: "low",
      };
    }

    return {
      label: "Available",
      className: "available",
    };
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="pharmacy-dashboard-loading">
        <div className="pharmacy-loading-brand">
          <div className="pharmacy-brand-icon">
            <span aria-hidden="true">✚</span>
          </div>

          <h2>Medicare</h2>

          <div className="pharmacy-loading-panel-label">
            PHARMACY PANEL
          </div>
        </div>

        <div className="pharmacy-loading-spinner" />

        <p>Loading medicines and stock details...</p>
      </div>
    );
  }

  // ERROR SCREEN
  if (error) {
    return (
      <div className="pharmacy-dashboard-error">
        <div className="pharmacy-error-card">
          <div className="pharmacy-brand-icon pharmacy-error-brand-icon">
            <span aria-hidden="true">✚</span>
          </div>

          <h2>Medicare</h2>

          <div className="pharmacy-error-panel-label">
            PHARMACY PANEL
          </div>

          <div className="pharmacy-error-icon">!</div>

          <h3>Unable to Load Medicines</h3>

          <p>{error}</p>

          <div className="pharmacy-error-actions">
            <button
              type="button"
              className="pharmacy-retry-btn"
              onClick={loadMedicines}
            >
              Try Again
            </button>

            <button
              type="button"
              className="pharmacy-error-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MAIN DASHBOARD
  return (
    <div className="pharmacy-dashboard">
      {/* SIDEBAR */}
      <aside className="pharmacy-sidebar">

        {/* MEDICARE BRAND */}
        <div className="pharmacy-brand">
          <div className="pharmacy-brand-top">
            <div className="pharmacy-brand-icon">
              <span aria-hidden="true">✚</span>
            </div>

            <div className="pharmacy-brand-name">
              <h2>Medicare</h2>
            </div>
          </div>

          <div className="pharmacy-brand-subtitle">
            PHARMACY PANEL
          </div>
        </div>

        <div className="pharmacy-menu-label">
          MAIN MENU
        </div>

        {/* NAVIGATION */}
        <nav className="pharmacy-menu">
          <Link
            to="/pharmacy-dashboard"
            className="pharmacy-link active"
            aria-current="page"
          >
            <span className="pharmacy-link-icon">▦</span>
            <span>Dashboard</span>
          </Link>

          <Link
            to="/add-medicine"
            className="pharmacy-link"
          >
            <span className="pharmacy-link-icon">＋</span>
            <span>Add Medicine</span>
          </Link>

          <Link
            to="/medicines"
            className="pharmacy-link"
          >
            <span className="pharmacy-link-icon">▣</span>
            <span>Medicine List</span>
          </Link>

          <Link
            to="/billing"
            className="pharmacy-link"
          >
            <span className="pharmacy-link-icon">▤</span>
            <span>Billing</span>
          </Link>

          <button
            type="button"
            className="pharmacy-link pharmacy-logout"
            onClick={handleLogout}
          >
            <span className="pharmacy-link-icon">↪</span>
            <span>Logout</span>
          </button>
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="pharmacy-sidebar-footer">
          <div className="pharmacy-secure-icon">✓</div>

          <div>
            <strong>Secure Portal</strong>
            <span>Healthcare management</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="pharmacy-content">

        {/* HEADER */}
        <header className="pharmacy-topbar">
          <div className="pharmacy-welcome">
            <span className="pharmacy-eyebrow">
              MEDICARE / PHARMACY
            </span>

            <h1>Pharmacy Dashboard</h1>

            <p>
              Manage medicines, monitor stock and handle billing.
            </p>
          </div>

          <div className="pharmacy-actions">
            <Link
              to="/billing"
              className="billing-top-btn"
            >
              <span aria-hidden="true">▤</span>
              Billing
            </Link>

            <Link
              to="/add-medicine"
              className="top-add-btn"
            >
              <span aria-hidden="true">＋</span>
              Add Medicine
            </Link>
          </div>
        </header>

        {/* STATISTICS */}
        <section
          className="pharmacy-cards"
          aria-label="Medicine stock statistics"
        >
          <article className="pharmacy-card total-card">
            <div className="card-icon">💊</div>

            <div className="pharmacy-stat-content">
              <h3>Total Medicines</h3>
              <p>{totalMedicines}</p>
              <small>Medicine records</small>
            </div>
          </article>

          <article className="pharmacy-card available-card">
            <div className="card-icon">✓</div>

            <div className="pharmacy-stat-content">
              <h3>Available</h3>
              <p>{availableMedicines}</p>
              <small>Stock above 10 units</small>
            </div>
          </article>

          <article className="pharmacy-card low-stock-card">
            <div className="card-icon">⚠</div>

            <div className="pharmacy-stat-content">
              <h3>Low Stock</h3>
              <p>{lowStockMedicines}</p>
              <small>1–10 units remaining</small>
            </div>
          </article>

          <article className="pharmacy-card out-stock-card">
            <div className="card-icon">!</div>

            <div className="pharmacy-stat-content">
              <h3>Out of Stock</h3>
              <p>{outOfStockMedicines}</p>
              <small>No stock remaining</small>
            </div>
          </article>
        </section>

        {/* QUICK ACTIONS */}
        <section className="pharmacy-section">
          <div className="section-header">
            <div>
              <h2>Quick Actions</h2>
              <p>Common pharmacy tasks</p>
            </div>
          </div>

          <div className="quick-actions">
            <Link
              to="/add-medicine"
              className="quick-action-card"
            >
              <span className="quick-icon">💊</span>

              <div>
                <h3>Add Medicine</h3>
                <p>Register a new medicine</p>
              </div>

              <span className="quick-action-arrow">→</span>
            </Link>

            <Link
              to="/medicines"
              className="quick-action-card"
            >
              <span className="quick-icon">📦</span>

              <div>
                <h3>Medicine List</h3>
                <p>Manage medicines and stock</p>
              </div>

              <span className="quick-action-arrow">→</span>
            </Link>

            <Link
              to="/billing"
              className="quick-action-card"
            >
              <span className="quick-icon">₹</span>

              <div>
                <h3>Billing</h3>
                <p>Create patient bills</p>
              </div>

              <span className="quick-action-arrow">→</span>
            </Link>
          </div>
        </section>

        {/* RECENT MEDICINES */}
        <section className="pharmacy-section">
          <div className="section-header">
            <div>
              <h2>Recent Medicines</h2>
              <p>Overview of medicine stock</p>
            </div>

            <Link
              to="/medicines"
              className="section-view-all"
            >
              View All <span>→</span>
            </Link>
          </div>

          <div className="pharmacy-table-wrapper">
            <table className="pharmacy-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Medicine</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {medicines.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-row">
                      No medicines found.
                    </td>
                  </tr>
                ) : (
                  medicines.slice(0, 5).map((medicine, index) => {
                    const stock = Number(medicine.stock ?? 0);
                    const status = getStockStatus(stock);
                    const price = Number(medicine.price ?? 0);

                    return (
                      <tr key={medicine.id ?? index}>
                        <td>{index + 1}</td>

                        <td>
                          <div className="medicine-name-cell">
                            <span className="medicine-row-icon">
                              💊
                            </span>

                            <strong>
                              {medicine.name || "Unnamed Medicine"}
                            </strong>
                          </div>
                        </td>

                        <td>
                          <span className="medicine-description">
                            {medicine.description || "—"}
                          </span>
                        </td>

                        <td className="medicine-price">
                          ₹ {Number.isFinite(price) ? price.toFixed(2) : "0.00"}
                        </td>

                        <td>
                          {stock > 0 ? (
                            <span className="stock-number">
                              {stock}
                            </span>
                          ) : (
                            <span className="stock-out">0</span>
                          )}
                        </td>

                        <td>
                          <span
                            className={`stock-status ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="pharmacy-table-footer">
            <span>
              Showing {Math.min(medicines.length, 5)} of{" "}
              {medicines.length} medicines
            </span>

            <Link to="/medicines">
              Manage Stock →
            </Link>
          </div>
        </section>

        {/* BILLING */}
        <section className="pharmacy-section">
          <div className="section-header">
            <div>
              <h2>Pharmacy Billing</h2>
              <p>Create a bill for a patient</p>
            </div>

            <Link
              to="/billing"
              className="section-view-all"
            >
              Open Billing <span>→</span>
            </Link>
          </div>

          <div className="billing-dashboard-card">
            <div className="billing-dashboard-icon">₹</div>

            <div className="billing-dashboard-content">
              <h3>Patient Billing</h3>

              <p>
                Create patient bills using medicines, quantities and prices.
              </p>
            </div>

            <Link
              to="/billing"
              className="billing-open-btn"
            >
              Create Bill <span>→</span>
            </Link>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pharmacy-footer">
          <strong>
            <span className="pharmacy-footer-icon">✚</span>
            Medicare
          </strong>

          <span>
            Hospital Management System · Pharmacy
          </span>
        </footer>
      </main>
    </div>
  );
}

export default PharmacyDashboard;