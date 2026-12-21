
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./AdminMedicineList.css";

const API_URL = "http://127.0.0.1:8000/api";

function AdminMedicineList() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get authentication token
  const getToken = useCallback(() => {
    return (
      localStorage.getItem("access") ||
      localStorage.getItem("access_token")
    );
  }, []);

  // Logout and clear stored session data
  const handleLogout = useCallback(() => {
    [
      "access",
      "access_token",
      "refresh",
      "refresh_token",
      "role",
      "username",
    ].forEach((key) => localStorage.removeItem(key));

    navigate("/", { replace: true });
  }, [navigate]);

  // Fetch medicines from the backend
  const getMedicines = useCallback(async () => {
    const token = getToken();

    if (!token) {
      setMedicines([]);
      setError("Login token not found. Please login again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/medicine-list/`,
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
        "Medicine Loading Error:",
        err.response?.data || err
      );

      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.detail ||
          err.response?.data?.error ||
          "Medicine loading failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, handleLogout]);

  useEffect(() => {
    getMedicines();
  }, [getMedicines]);

  // Delete medicine
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this medicine?"
    );

    if (!confirmDelete) return;

    const token = getToken();

    if (!token) {
      window.alert("Login token not found. Please login again.");
      return;
    }

    try {
      await axios.delete(
        `${API_URL}/medicine/delete/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      window.alert("Medicine deleted successfully.");
      await getMedicines();
    } catch (err) {
      console.error(
        "Medicine Delete Error:",
        err.response?.data || err
      );

      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      window.alert(
        err.response?.data?.detail ||
          err.response?.data?.error ||
          "Delete failed."
      );
    }
  };

  // Get stock badge details
  const getStockStatus = (stockValue) => {
    const quantity = Number(stockValue ?? 0);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      return {
        className: "medicine-stock-empty",
        label: "Out of Stock",
      };
    }

    if (quantity <= 10) {
      return {
        className: "medicine-stock-low",
        label: `${quantity} left`,
      };
    }

    return {
      className: "medicine-stock-available",
      label: `${quantity} in stock`,
    };
  };

  // Format medicine price
  const formatPrice = (price) => {
    const amount = Number(price);

    return Number.isFinite(amount) ? amount.toFixed(2) : "0.00";
  };

  // Navigation buttons
  const NavigationButtons = () => (
    <div className="medicine-list-navigation">
      <Link
        to="/admin-dashboard"
        className="medicine-dashboard-button"
      >
        <span>←</span>
        Back to Dashboard
      </Link>

      <Link
        to="/add-medicine"
        className="medicine-add-button"
      >
        <span>+</span>
        Add Medicine
      </Link>
    </div>
  );

  // Loading screen
  if (loading) {
    return (
      <div className="medicine-list-page">
        <main className="medicine-list-container">
          <NavigationButtons />

          <div className="medicine-state-card">
            <div className="medicine-loading-spinner" />

            <h2>Loading Medicines</h2>

            <p>
              Please wait while we load the medicine records.
            </p>
          </div>
        </main>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="medicine-list-page">
        <main className="medicine-list-container">
          <NavigationButtons />

          <div className="medicine-state-card medicine-error-card">
            <div className="medicine-error-icon">!</div>

            <h2>Unable to Load Medicines</h2>

            <p>{error}</p>

            <button
              type="button"
              className="medicine-retry-button"
              onClick={getMedicines}
            >
              ↻ Retry
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Main medicine list screen
  return (
    <div className="medicine-list-page">
      <main className="medicine-list-container">
        {/* TOP NAVIGATION */}
        <NavigationButtons />

        {/* PAGE HEADER */}
        <div className="medicine-page-header">
          <div>
            <span className="medicine-eyebrow">
              HOSPITAL ERP / PHARMACY MANAGEMENT
            </span>

            <h1>Medicine List</h1>

            <p>
              Manage available medicines, prices and stock
              information in one place.
            </p>
          </div>

          <div className="medicine-total-badge">
            <span className="medicine-total-dot" />
            Total Medicines
            <strong>{medicines.length}</strong>
          </div>
        </div>

        {/* MEDICINE INVENTORY CARD */}
        <section className="medicine-list-card">
          <div className="medicine-list-card-header">
            <div>
              <h2>Medicine Inventory</h2>

              <p>
                View medicine details and manage inventory records.
              </p>
            </div>

            <button
              type="button"
              className="medicine-refresh-button"
              onClick={getMedicines}
            >
              <span>↻</span>
              Refresh
            </button>
          </div>

          {medicines.length === 0 ? (
            /* EMPTY STATE */
            <div className="medicine-empty-state">
              <div className="medicine-empty-icon">
                <svg
                  width="42"
                  height="42"
                  viewBox="0 0 48 48"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="7"
                    y="15"
                    width="34"
                    height="20"
                    rx="10"
                    stroke="currentColor"
                    strokeWidth="2"
                  />

                  <path
                    d="M24 15V35"
                    stroke="currentColor"
                    strokeWidth="2"
                  />

                  <path
                    d="M12 25H19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <h3>No Medicines Found</h3>

              <p>
                No medicines have been added yet.
                Add a medicine to get started.
              </p>

              <Link
                to="/add-medicine"
                className="medicine-empty-add-button"
              >
                <span>+</span>
                Add Medicine
              </Link>
            </div>
          ) : (
            /* MEDICINE TABLE */
            <div className="medicine-table-wrapper">
              <table className="medicine-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Medicine</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {medicines.map((medicine, index) => {
                    const stockStatus = getStockStatus(
                      medicine.stock
                    );

                    return (
                      <tr key={medicine.id ?? index}>
                        <td>
                          <span className="medicine-id">
                            #{medicine.id ?? index + 1}
                          </span>
                        </td>

                        <td>
                          <div className="medicine-name-cell">
                            <div className="medicine-item-icon">
                              Rx
                            </div>

                            <strong>
                              {medicine.name || "-"}
                            </strong>
                          </div>
                        </td>

                        <td>
                          <span
                            className="medicine-description"
                            title={medicine.description || ""}
                          >
                            {medicine.description || "-"}
                          </span>
                        </td>

                        <td>
                          <span className="medicine-price">
                            ₹ {formatPrice(medicine.price)}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`medicine-stock-badge ${stockStatus.className}`}
                          >
                            {stockStatus.label}
                          </span>
                        </td>

                        <td>
                          <div className="medicine-actions">
                            <Link
                              to={`/edit-medicine/${medicine.id}`}
                              className="medicine-edit-button"
                              aria-label={`Edit ${
                                medicine.name || "medicine"
                              }`}
                            >
                              Edit
                            </Link>

                            <button
                              type="button"
                              className="medicine-delete-button"
                              onClick={() =>
                                handleDelete(medicine.id)
                              }
                              aria-label={`Delete ${
                                medicine.name || "medicine"
                              }`}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TABLE FOOTER */}
          {medicines.length > 0 && (
            <div className="medicine-table-footer">
              <span>
                Showing <strong>{medicines.length}</strong>{" "}
                medicine{medicines.length !== 1 ? "s" : ""}
              </span>

              <span className="medicine-footer-indicator">
                <span />
                Inventory records
              </span>
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="medicine-page-footer">
          <strong>✚ Medicare</strong>
          <span>Pharmacy Management</span>
        </footer>
      </main>
    </div>
  );
}

export default AdminMedicineList;
