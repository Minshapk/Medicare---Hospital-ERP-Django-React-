
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./BillList.css";

const API_BASE = "http://127.0.0.1:8000/api";

function AdminBillingList() {
    const navigate = useNavigate();

    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Authentication token
    const getToken = () =>
        localStorage.getItem("access") ||
        localStorage.getItem("access_token");

    const getHeaders = () => ({
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
    });

    // Fetch bills
    const fetchBills = useCallback(async () => {
        setLoading(true);
        setError("");

        const token = getToken();

        if (!token) {
            setError("Login session not found. Please login again.");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(
                `${API_BASE}/billing-list/`,
                {
                    headers: getHeaders(),
                }
            );

            console.log("ADMIN BILL LIST RESPONSE:", response.data);

            if (Array.isArray(response.data)) {
                setBills(response.data);
            } else if (Array.isArray(response.data?.results)) {
                setBills(response.data.results);
            } else {
                setBills([]);
            }
        } catch (err) {
            console.error(
                "Admin Bill List Error:",
                err.response?.data || err
            );

            if (err.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh");
                localStorage.removeItem("refresh_token");

                navigate("/");
                return;
            }

            if (err.response?.status === 403) {
                setError(
                    "You do not have permission to view bills."
                );
            } else {
                setError(
                    err.response?.data?.detail ||
                    err.response?.data?.error ||
                    "Failed to load bills."
                );
            }
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchBills();
    }, [fetchBills]);

    // Format amount
    const formatAmount = (value) => {
        const amount = Number(value || 0);
        return (Number.isFinite(amount) ? amount : 0).toFixed(2);
    };

    // Medicine total
    const getMedicineTotal = (bill) => {
        if (!Array.isArray(bill?.items)) {
            return 0;
        }

        return bill.items.reduce((total, item) => {
            return total + Number(item?.total_price || 0);
        }, 0);
    };

    // View bill details
    const handleViewBill = (billId) => {
        if (!billId) return;
        navigate(`/admin-view-bill/${billId}`);
    };

    // Format creation date
    const formatDate = (value) => {
        if (!value) return "-";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return date.toLocaleString();
    };

    // Loading state
    if (loading) {
        return (
            <div className="bill-list-page">
                <main className="bill-list-main">
                    <div className="bill-list-navigation">
                        <Link
                            to="/admin-dashboard"
                            className="bill-list-dashboard-button"
                        >
                            <span>←</span>
                            Back to Dashboard
                        </Link>

                        <Link
                            to="/admin-billing"
                            className="bill-list-create-button"
                        >
                            <span>+</span>
                            Create Bill
                        </Link>
                    </div>

                    <div className="bill-list-state-card">
                        <span className="bill-list-spinner" />
                        <h2>Loading Bills</h2>
                        <p>
                            Please wait while billing records are loaded.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="bill-list-page">
            <main className="bill-list-main">

                {/* TOP NAVIGATION */}
                <div className="bill-list-navigation">
                    <Link
                        to="/admin-dashboard"
                        className="bill-list-dashboard-button"
                    >
                        <span>←</span>
                        Back to Dashboard
                    </Link>

                    <Link
                        to="/admin-billing"
                        className="bill-list-create-button"
                    >
                        <span>+</span>
                        Create Bill
                    </Link>
                </div>

                {/* PAGE HEADER */}
                <div className="bill-list-page-header">
                    <div>
                        <span className="bill-list-eyebrow">
                            HOSPITAL ERP / BILLING MANAGEMENT
                        </span>

                        <h1>Bill List</h1>

                        <p>
                            Review generated hospital bills, amounts and
                            payment status.
                        </p>
                    </div>

                    <div className="bill-list-total-badge">
                        <span />
                        Total Bills
                        <strong>{bills.length}</strong>
                    </div>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="bill-list-error" role="alert">
                        <span className="bill-list-error-icon">!</span>

                        <p>{error}</p>

                        <button
                            type="button"
                            className="bill-list-retry-button"
                            onClick={fetchBills}
                        >
                            ↻ Retry
                        </button>
                    </div>
                )}

                {/* BILLS CARD */}
                {!error && (
                    <section className="bill-list-card">
                        <div className="bill-list-card-header">
                            <div>
                                <h2>Billing Records</h2>
                                <p>
                                    All generated hospital bills and payment
                                    information.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="bill-list-refresh-button"
                                onClick={fetchBills}
                            >
                                <span>↻</span>
                                Refresh
                            </button>
                        </div>

                        {/* EMPTY STATE */}
                        {bills.length === 0 ? (
                            <div className="bill-list-empty">
                                <div className="bill-list-empty-icon">
                                    <svg
                                        width="42"
                                        height="42"
                                        viewBox="0 0 48 48"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <rect
                                            x="10"
                                            y="6"
                                            width="28"
                                            height="36"
                                            rx="4"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        />

                                        <path
                                            d="M17 17H31M17 24H31M17 31H26"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </div>

                                <h2>No Bills Found</h2>

                                <p>
                                    No billing records have been created yet.
                                    Create a bill to get started.
                                </p>

                                <Link
                                    to="/admin-billing"
                                    className="bill-list-empty-create-button"
                                >
                                    <span>+</span>
                                    Create Bill
                                </Link>
                            </div>
                        ) : (
                            <>
                                {/* BILL TABLE */}
                                <div className="bill-list-table-wrapper">
                                    <table className="bill-list-table">
                                        <thead>
                                            <tr>
                                                <th>Bill ID</th>
                                                <th>Patient</th>
                                                <th>Doctor Fee</th>
                                                <th>Medicine Total</th>
                                                <th>Grand Total</th>
                                                <th>Payment Status</th>
                                                <th>Created At</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {bills.map((bill) => {
                                                const medicineTotal =
                                                    getMedicineTotal(bill);

                                                const isPaid =
                                                    String(
                                                        bill.payment_status || ""
                                                    ).toLowerCase() === "paid";

                                                return (
                                                    <tr key={bill.id}>
                                                        <td>
                                                            <span className="bill-list-id">
                                                                #{bill.id}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <div className="bill-list-patient">
                                                                <span className="bill-list-patient-avatar">
                                                                    {String(
                                                                        bill.patient_name ||
                                                                        "P"
                                                                    )
                                                                        .charAt(0)
                                                                        .toUpperCase()}
                                                                </span>

                                                                <strong>
                                                                    {bill.patient_name ||
                                                                        "-"}
                                                                </strong>
                                                            </div>
                                                        </td>

                                                        <td>
                                                            <span className="bill-list-amount">
                                                                ₹
                                                                {formatAmount(
                                                                    bill.doctor_fee
                                                                )}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <span className="bill-list-amount">
                                                                ₹
                                                                {formatAmount(
                                                                    medicineTotal
                                                                )}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <strong className="bill-grand-total">
                                                                ₹
                                                                {formatAmount(
                                                                    bill.total_amount
                                                                )}
                                                            </strong>
                                                        </td>

                                                        <td>
                                                            <span
                                                                className={`bill-list-status ${
                                                                    isPaid
                                                                        ? "paid"
                                                                        : "unpaid"
                                                                }`}
                                                            >
                                                                {isPaid
                                                                    ? "Paid"
                                                                    : "Unpaid"}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <span className="bill-list-created-date">
                                                                {formatDate(
                                                                    bill.created_at
                                                                )}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <button
                                                                type="button"
                                                                className="view-bill-btn"
                                                                onClick={() =>
                                                                    handleViewBill(
                                                                        bill.id
                                                                    )
                                                                }
                                                            >
                                                                View Bill
                                                                <span>→</span>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                {/* TABLE FOOTER */}
                                <div className="bill-list-table-footer">
                                    <span>
                                        Showing{" "}
                                        <strong>{bills.length}</strong>{" "}
                                        bill{bills.length !== 1 ? "s" : ""}
                                    </span>

                                    <span className="bill-list-footer-indicator">
                                        <span />
                                        Billing records
                                    </span>
                                </div>
                            </>
                        )}
                    </section>
                )}

                {/* FOOTER */}
                <footer className="bill-list-page-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Billing & Payment Management</span>
                </footer>

            </main>
        </div>
    );
}

export default AdminBillingList;
