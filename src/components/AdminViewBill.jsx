
import React, {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useNavigate,
    useParams,
} from "react-router-dom";

import axios from "axios";

import "./BillDetail.css";

// =========================================================
// API
// =========================================================

const API_BASE = "http://127.0.0.1:8000/api";

// =========================================================
// Admin View Bill
// =========================================================

function AdminViewBill() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [paymentMethod, setPaymentMethod] =
        useState("cash");

    const [paying, setPaying] = useState(false);

    // =====================================================
    // Get Token
    // =====================================================

    const getToken = () => {
        return (
            localStorage.getItem("access") ||
            localStorage.getItem("access_token")
        );
    };

    // =====================================================
    // Get Headers
    // =====================================================

    const getHeaders = () => {
        const token = getToken();

        return {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        };
    };

    // =====================================================
    // Handle Unauthorized
    // =====================================================

    const handleUnauthorized = () => {

        localStorage.removeItem("access");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh");
        localStorage.removeItem("refresh_token");

        navigate("/");
    };

    // =====================================================
    // Fetch Bill
    // =====================================================

    useEffect(() => {

        const fetchBill = async () => {

            try {

                setLoading(true);
                setError("");

                const token = getToken();

                if (!token) {
                    setError(
                        "Login session not found. Please login again."
                    );
                    return;
                }

                if (!id) {
                    setError("Bill ID is missing.");
                    return;
                }

                const response = await axios.get(
                    `${API_BASE}/billing/${id}/`,
                    {
                        headers: getHeaders(),
                    }
                );

                console.log(
                    "BILL DETAIL RESPONSE:",
                    response.data
                );

                setBill(response.data);

                if (response.data.payment_method) {
                    setPaymentMethod(
                        response.data.payment_method
                    );
                }

            } catch (err) {

                console.error(
                    "Bill Detail Error:",
                    err.response?.data || err
                );

                if (err.response?.status === 401) {
                    handleUnauthorized();
                    return;
                }

                if (err.response?.status === 403) {
                    setError(
                        "You do not have permission to view this bill."
                    );
                    return;
                }

                if (err.response?.status === 404) {
                    setError("Bill not found.");
                    return;
                }

                setError(
                    err.response?.data?.detail ||
                    err.response?.data?.error ||
                    "Failed to load bill."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchBill();

    }, [id, navigate]);

    // =====================================================
    // Mark As Paid
    // =====================================================

    const markAsPaid = async () => {

        if (paying) return;

        if (!paymentMethod) {
            alert("Please select a payment method.");
            return;
        }

        try {

            const token = getToken();

            if (!token) {
                alert(
                    "Login session not found. Please login again."
                );
                navigate("/");
                return;
            }

            setPaying(true);

            const response = await axios.patch(
                `${API_BASE}/billing/${id}/paid/`,
                {
                    payment_method: paymentMethod,
                },
                {
                    headers: getHeaders(),
                }
            );

            console.log(
                "BILL PAID RESPONSE:",
                response.data
            );

            setBill(response.data);

            alert("Payment successful!");

        } catch (err) {

            console.error("MARK PAID ERROR:", err);
            console.error(
                "BACKEND RESPONSE:",
                err.response?.data
            );

            if (err.response?.status === 401) {
                handleUnauthorized();
                return;
            }

            const backendError = err.response?.data;

            let errorMessage =
                "Failed to mark bill as paid.";

            if (typeof backendError === "string") {
                errorMessage = backendError;
            } else if (backendError?.error) {
                errorMessage = backendError.error;
            } else if (backendError?.detail) {
                errorMessage = backendError.detail;
            } else if (backendError?.payment_method) {
                errorMessage = Array.isArray(
                    backendError.payment_method
                )
                    ? backendError.payment_method.join(", ")
                    : backendError.payment_method;
            } else if (backendError) {
                errorMessage = JSON.stringify(
                    backendError,
                    null,
                    2
                );
            } else if (err.message) {
                errorMessage = err.message;
            }

            alert(errorMessage);

        } finally {
            setPaying(false);
        }
    };

    // =====================================================
    // Format Amount
    // =====================================================

    const formatAmount = (value) => {
        return Number(value || 0).toFixed(2);
    };

    // =====================================================
    // Format Date
    // =====================================================

    const formatDate = (value) => {

        if (!value) return "-";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "-";
        }

        return date.toLocaleString();
    };

    // =====================================================
    // Medicine Total
    // =====================================================

    const medicineTotal =
        (bill?.items || []).reduce(
            (total, item) => {
                return (
                    total +
                    Number(item.total_price || 0)
                );
            },
            0
        );

    // =====================================================
    // Loading
    // =====================================================

    if (loading) {

        return (
            <div className="bill-detail-page">
                <div className="bill-detail-loading">
                    Loading bill...
                </div>
            </div>
        );
    }

    // =====================================================
    // Error
    // =====================================================

    if (error) {

        return (
            <div className="bill-detail-page">

                <div className="bill-detail-container">

                    <div className="bill-detail-error">
                        {error}
                    </div>

                    <button
                        type="button"
                        className="bill-back-btn"
                        onClick={() =>
                            navigate("/admin-billing-list")
                        }
                    >
                        Back to Billing List
                    </button>

                    <button
                        type="button"
                        className="bill-back-btn"
                        onClick={() =>
                            navigate("/admin-dashboard")
                        }
                    >
                        Admin Dashboard
                    </button>

                </div>

            </div>
        );
    }

    // =====================================================
    // No Bill
    // =====================================================

    if (!bill) {

        return (
            <div className="bill-detail-page">

                <div className="bill-detail-container">

                    <div className="bill-detail-error">
                        Bill data not found.
                    </div>

                    <button
                        type="button"
                        className="bill-back-btn"
                        onClick={() =>
                            navigate("/admin-billing-list")
                        }
                    >
                        Back to Billing List
                    </button>

                </div>

            </div>
        );
    }

    // =====================================================
    // Page
    // =====================================================

    return (

        <div className="bill-detail-page">

            <div className="bill-detail-container">

                {/* Header */}

                <div className="bill-detail-header">

                    <div>

                        <h1>
                            Bill #{bill.id}
                        </h1>

                        <p>
                            Created on{" "}
                            {formatDate(bill.created_at)}
                        </p>

                    </div>

                    <div className="bill-header-actions">

                        <button
                            type="button"
                            className="bill-back-btn"
                            onClick={() =>
                                navigate("/admin-billing-list")
                            }
                        >
                            Back
                        </button>

                        <button
                            type="button"
                            className="bill-print-btn"
                            onClick={() => window.print()}
                        >
                            Print Bill
                        </button>

                    </div>

                </div>

                {/* Payment Status */}

                <div className="bill-status-section">

                    <span className="bill-status-label">
                        Payment Status
                    </span>

                    <span
                        className={`bill-status ${
                            bill.payment_status === "paid"
                                ? "paid"
                                : "unpaid"
                        }`}
                    >
                        {bill.payment_status === "paid"
                            ? "Paid"
                            : "Unpaid"}
                    </span>

                    {bill.payment_status !== "paid" && (

                        <div className="bill-payment-controls">

                            <label htmlFor="paymentMethod">
                                Payment Method
                            </label>

                            <select
                                id="paymentMethod"
                                className="bill-payment-select"
                                value={paymentMethod}
                                onChange={(e) =>
                                    setPaymentMethod(e.target.value)
                                }
                                disabled={paying}
                            >

                                <option value="cash">
                                    Cash
                                </option>

                                <option value="card">
                                    Card
                                </option>

                                <option value="upi">
                                    UPI
                                </option>

                            </select>

                            <button
                                type="button"
                                className="mark-paid-btn"
                                onClick={markAsPaid}
                                disabled={paying}
                            >
                                {paying
                                    ? "Processing..."
                                    : "Mark as Paid"}
                            </button>

                        </div>

                    )}

                </div>

                {/* Successful Payment Information */}

                {bill.payment_status === "paid" && (

                    <div className="bill-payment-info">

                        <div>
                            <span>Payment Method</span>

                            <strong>
                                {(bill.payment_method || "-").toUpperCase()}
                            </strong>
                        </div>

                        <div>
                            <span>Paid Amount</span>

                            <strong>
                                ₹{formatAmount(bill.paid_amount)}
                            </strong>
                        </div>

                        <div>
                            <span>Last Successfully Paid</span>

                            <strong>
                                {formatDate(bill.paid_at)}
                            </strong>
                        </div>

                    </div>

                )}

                {/* Patient Information */}

                <div className="bill-info-card">

                    <h2>
                        Patient Information
                    </h2>

                    <div className="bill-info-grid">

                        <div>
                            <span>Patient</span>

                            <strong>
                                {bill.patient_name || "-"}
                            </strong>
                        </div>

                        <div>
                            <span>Patient ID</span>

                            <strong>
                                {bill.patient_id || bill.patient || "-"}
                            </strong>
                        </div>

                        <div>
                            <span>Appointment</span>

                            <strong>
                                {bill.appointment || "-"}
                            </strong>
                        </div>

                    </div>

                </div>

                {/* Medicine Details */}

                <div className="bill-items-card">

                    <h2>
                        Medicine Details
                    </h2>

                    <div className="bill-table-wrapper">

                        <table className="bill-detail-table">

                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Medicine</th>
                                    <th>Quantity</th>
                                    <th>Unit Price</th>
                                    <th>Total</th>
                                </tr>
                            </thead>

                            <tbody>

                                {Array.isArray(bill.items) &&
                                bill.items.length > 0 ? (

                                    bill.items.map((item, index) => (

                                        <tr key={item.id || index}>

                                            <td>
                                                {index + 1}
                                            </td>

                                            <td>
                                                {item.medicine_name ||
                                                    item.medicine ||
                                                    "-"}
                                            </td>

                                            <td>
                                                {item.quantity}
                                            </td>

                                            <td>
                                                ₹{formatAmount(item.unit_price)}
                                            </td>

                                            <td>
                                                ₹{formatAmount(item.total_price)}
                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="no-bill-items"
                                        >
                                            No medicines found.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

                {/* Bill Summary */}

                <div className="bill-summary-card">

                    <div className="bill-summary-row">

                        <span>
                            Doctor Fee
                        </span>

                        <strong>
                            ₹{formatAmount(bill.doctor_fee)}
                        </strong>

                    </div>

                    <div className="bill-summary-row">

                        <span>
                            Medicine Total
                        </span>

                        <strong>
                            ₹{formatAmount(medicineTotal)}
                        </strong>

                    </div>

                    <div className="bill-summary-row grand">

                        <span>
                            Grand Total
                        </span>

                        <strong>
                            ₹{formatAmount(bill.total_amount)}
                        </strong>

                    </div>

                </div>

                {/* Footer */}

                <div className="bill-footer-actions">

                    <Link
                        to="/admin-billing"
                        className="new-bill-btn"
                    >
                        Create New Bill
                    </Link>

                    <button
                        type="button"
                        className="bill-back-btn"
                        onClick={() =>
                            navigate("/admin-dashboard")
                        }
                    >
                        Admin Dashboard
                    </button>

                </div>

            </div>

        </div>
    );
}

export default AdminViewBill;
