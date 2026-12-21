import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./AddMedicine.css";

const API_URL = "http://127.0.0.1:8000/api";

// Role-based dashboard path
const getDashboardPath = () => {
  const role = (localStorage.getItem("role") || "")
    .trim()
    .toLowerCase();

  const dashboardRoutes = {
    admin: "/admin-dashboard",
    doctor: "/doctor-dashboard",
    receptionist: "/reception-dashboard",
    pharmacist: "/pharmacy-dashboard",
    pharmacy: "/pharmacy-dashboard",
  };

  return dashboardRoutes[role] || "/";
};

function AddMedicine() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Get authentication token
  const getToken = () => {
    return (
      localStorage.getItem("access") ||
      localStorage.getItem("access_token")
    );
  };

  // Save medicine
  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Medicine name is required.");
      return;
    }

    if (
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      setError("Please enter a valid price.");
      return;
    }

    if (
      stock === "" ||
      !Number.isFinite(Number(stock)) ||
      Number(stock) < 0 ||
      !Number.isInteger(Number(stock))
    ) {
      setError("Please enter a valid whole-number stock quantity.");
      return;
    }

    const token = getToken();

    if (!token) {
      setError("Login token not found. Please login again.");
      return;
    }

    const data = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      stock: Number(stock),
    };

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/medicine/`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      console.log("Medicine Added:", response.data);

      window.alert("Medicine Added Successfully");

      setName("");
      setDescription("");
      setPrice("");
      setStock("");

      // Open Medicine List after successful save
      navigate("/medicines");
    } catch (err) {
      console.error(
        "Medicine Save Error:",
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

        setError("Session expired. Please login again.");
      } else {
        setError(
          err.response?.data?.detail ||
            err.response?.data?.error ||
            (
              err.response?.data
                ? JSON.stringify(err.response.data)
                : "Failed to save medicine."
            )
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-medicine-page">
      <main className="add-medicine-main">

        {/* TOP NAVIGATION */}
        <div className="add-medicine-navigation">
          <Link
            to={getDashboardPath()}
            className="add-medicine-dashboard-button"
          >
            <span>←</span>
            Back to Dashboard
          </Link>

          <Link
            to="/medicines"
            className="add-medicine-list-button"
          >
            Back to Medicine List
            <span>→</span>
          </Link>
        </div>

        {/* PAGE HEADER */}
        <div className="add-medicine-page-header">
          <div>
            <span className="add-medicine-eyebrow">
              HOSPITAL ERP / PHARMACY MANAGEMENT
            </span>

            <h1>Add Medicine</h1>

            <p>
              Add a new medicine and manage its price
              and available stock.
            </p>
          </div>

          <div className="add-medicine-status-badge">
            <span />
            New Medicine
          </div>
        </div>

        {/* FORM CARD */}
        <section className="add-medicine-container">

          {/* CARD HEADER */}
          <div className="add-medicine-card-heading">
            <div className="add-medicine-card-icon">
              Rx
            </div>

            <div>
              <h2>Medicine Information</h2>

              <p>
                Enter the medicine details in the form below.
              </p>
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              className="add-medicine-error"
              role="alert"
            >
              <span className="add-medicine-error-icon">
                !
              </span>

              <p>{error}</p>
            </div>
          )}

          {/* FORM */}
          <form
            className="add-medicine-form"
            onSubmit={handleSave}
          >

            {/* BASIC INFORMATION */}
            <section className="add-medicine-section">
              <div className="add-medicine-section-heading">
                <span>01</span>
                <h3>Basic Information</h3>
              </div>

              <div className="add-medicine-form-grid">
                <div className="add-medicine-field add-medicine-full">
                  <label htmlFor="medicine-name">
                    Medicine Name <span>*</span>
                  </label>

                  <input
                    id="medicine-name"
                    type="text"
                    placeholder="Enter medicine name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="add-medicine-field add-medicine-full">
                  <label htmlFor="medicine-description">
                    Description
                  </label>

                  <textarea
                    id="medicine-description"
                    placeholder="Enter medicine description"
                    value={description}
                    rows="4"
                    onChange={(e) =>
                      setDescription(e.target.value)
                    }
                  />
                </div>
              </div>
            </section>

            {/* PRICE AND STOCK */}
            <section className="add-medicine-section">
              <div className="add-medicine-section-heading">
                <span>02</span>
                <h3>Price &amp; Inventory</h3>
              </div>

              <div className="add-medicine-form-grid">
                <div className="add-medicine-field">
                  <label htmlFor="medicine-price">
                    Price (₹) <span>*</span>
                  </label>

                  <div className="add-medicine-input-with-prefix">
                    <span>₹</span>

                    <input
                      id="medicine-price"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Enter price"
                      value={price}
                      onChange={(e) =>
                        setPrice(e.target.value)
                      }
                      required
                    />
                  </div>
                </div>

                <div className="add-medicine-field">
                  <label htmlFor="medicine-stock">
                    Stock Quantity <span>*</span>
                  </label>

                  <input
                    id="medicine-stock"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Enter stock quantity"
                    value={stock}
                    onChange={(e) =>
                      setStock(e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            </section>

            {/* FORM ACTIONS */}
            <div className="add-medicine-actions">
              <p className="add-medicine-required-note">
                <span>*</span> Required fields
              </p>

              <div className="add-medicine-action-buttons">
                <button
                  type="button"
                  className="add-medicine-cancel-button"
                  onClick={() => navigate("/medicines")}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-medicine-save-button"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="add-medicine-button-spinner" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <span>✓</span>
                      Save Medicine
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* FOOTER */}
        <footer className="add-medicine-footer">
          <strong>✚ Medicare</strong>
          <span>Pharmacy Management</span>
        </footer>

      </main>
    </div>
  );
}

export default AddMedicine;