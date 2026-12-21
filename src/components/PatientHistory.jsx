
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "./PatientHistory.css";

const API_BASE = "http://127.0.0.1:8000/api";

function getToken() {
    return (
        localStorage.getItem("access") ||
        localStorage.getItem("access_token")
    );
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatTime(value) {
    if (!value) return "-";

    const parts = String(value).split(":");

    if (parts.length < 2) return value;

    const date = new Date();
    date.setHours(Number(parts[0]), Number(parts[1]), 0, 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

function displayValue(value) {
    if (value === null || value === undefined || value === "") {
        return "-";
    }

    return value;
}

function getDoctorName(doctor) {
    if (!doctor) return "-";

    if (typeof doctor === "string") return doctor;

    return (
        doctor.name ||
        doctor.full_name ||
        doctor.username ||
        "-"
    );
}

function PatientHistory() {
    const { patientId } = useParams();
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadHistory = async () => {
            setLoading(true);
            setError("");
            setData(null);

            const token = getToken();

            if (!token) {
                if (isMounted) {
                    setError("Login token not found. Please log in again.");
                    setLoading(false);
                }
                return;
            }

            if (!patientId) {
                if (isMounted) {
                    setError("Patient ID is missing.");
                    setLoading(false);
                }
                return;
            }

            try {
                const response = await axios.get(
                    `${API_BASE}/patient-history/${patientId}/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (isMounted) {
                    console.log("PATIENT HISTORY:", response.data);
                    setData(response.data);
                }
            } catch (err) {
                console.error(
                    "Patient history error:",
                    err.response?.data || err
                );

                if (isMounted) {
                    const status = err.response?.status;

                    const message =
                        err.response?.data?.detail ||
                        err.response?.data?.error ||
                        (status === 401
                            ? "Your session has expired. Please log in again."
                            : status === 403
                              ? "You do not have permission to view this history."
                              : status === 404
                                ? "Patient history was not found."
                                : "Failed to load patient history. Please try again.");

                    setError(message);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadHistory();

        return () => {
            isMounted = false;
        };
    }, [patientId]);

    const patient = data?.patient || {};

    const appointments = Array.isArray(data?.appointments)
        ? data.appointments
        : Array.isArray(data?.appointments?.results)
          ? data.appointments.results
          : [];

    const prescriptions = Array.isArray(data?.prescriptions)
        ? data.prescriptions
        : Array.isArray(data?.prescriptions?.results)
          ? data.prescriptions.results
          : [];

    const handleRetry = () => {
        setData(null);
        setError("");
        setLoading(true);

        const token = getToken();

        if (!token) {
            setError("Login token not found. Please log in again.");
            setLoading(false);
            return;
        }

        axios
            .get(`${API_BASE}/patient-history/${patientId}/`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            .then((response) => {
                setData(response.data);
                setError("");
            })
            .catch((err) => {
                setError(
                    err.response?.data?.detail ||
                    err.response?.data?.error ||
                    "Unable to load patient history. Please try again."
                );
            })
            .finally(() => {
                setLoading(false);
            });
    };

    if (loading) {
        return (
            <div className="history-page">
                <div className="history-container">
                    <div className="history-state-card">
                        <div className="history-loader" />
                        <h2>Loading patient history</h2>
                        <p>Please wait while we retrieve the records.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="history-page">
                <div className="history-container">
                    <div className="history-header">
                        <button
                            type="button"
                            className="history-back-btn"
                            onClick={() => navigate(-1)}
                        >
                            <span aria-hidden="true">←</span> Back
                        </button>

                        <div className="history-heading">
                            <span className="history-eyebrow">
                                MEDICARE / PATIENT RECORDS
                            </span>
                            <h1>Patient History</h1>
                            <p>View the patient's medical records.</p>
                        </div>
                    </div>

                    <div className="history-error-card">
                        <div className="history-error-icon">!</div>
                        <h2>Unable to load history</h2>
                        <p>{error}</p>

                        <div className="history-error-actions">
                            <button
                                type="button"
                                className="history-primary-btn"
                                onClick={handleRetry}
                            >
                                Try Again
                            </button>

                            <button
                                type="button"
                                className="history-secondary-btn"
                                onClick={() => navigate(-1)}
                            >
                                Go Back
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const appointmentCount = appointments.length;
    const prescriptionCount = prescriptions.length;

    return (
        <div className="history-page">
            <div className="history-container">
                {/* Page Header */}
                <header className="history-header">
                    <button
                        type="button"
                        className="history-back-btn"
                        onClick={() => navigate(-1)}
                    >
                        <span aria-hidden="true">←</span> Back
                    </button>

                    <div className="history-heading">
                        <span className="history-eyebrow">
                            MEDICARE / PATIENT RECORDS
                        </span>
                        <h1>Patient History</h1>
                        <p>
                            View patient information, appointments and
                            prescription records.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="history-refresh-btn"
                        onClick={handleRetry}
                    >
                        <span aria-hidden="true">↻</span> Refresh
                    </button>
                </header>

                {/* Patient Profile */}
                <section className="history-patient-card">
                    <div className="history-avatar">
                        {String(patient.name || "P")
                            .trim()
                            .charAt(0)
                            .toUpperCase()}
                    </div>

                    <div className="history-patient-main">
                        <span className="history-card-label">
                            PATIENT PROFILE
                        </span>

                        <h2>{displayValue(patient.name || "Patient")}</h2>

                        <p>
                            Patient ID:{" "}
                            <strong>{displayValue(patient.id || patientId)}</strong>
                        </p>
                    </div>

                    <div className="history-profile-status">
                        <span className="history-status-dot" />
                        Medical Record
                    </div>
                </section>

                {/* Patient Details */}
                <section className="history-details-section">
                    <div className="history-section-heading">
                        <div>
                            <span className="history-card-label">
                                PERSONAL INFORMATION
                            </span>
                            <h2>Patient Details</h2>
                        </div>
                    </div>

                    <div className="history-details-grid">
                        <div className="history-detail">
                            <span>Patient ID</span>
                            <strong>
                                {displayValue(patient.id || patientId)}
                            </strong>
                        </div>

                        <div className="history-detail">
                            <span>Age</span>
                            <strong>
                                {patient.age !== null &&
                                patient.age !== undefined &&
                                patient.age !== ""
                                    ? `${patient.age} years`
                                    : "-"}
                            </strong>
                        </div>

                        <div className="history-detail">
                            <span>Gender</span>
                            <strong>{displayValue(patient.gender)}</strong>
                        </div>

                        <div className="history-detail">
                            <span>Phone Number</span>
                            <strong>{displayValue(patient.phone)}</strong>
                        </div>

                        <div className="history-detail">
                            <span>Blood Group</span>
                            <strong>
                                {displayValue(patient.blood_group)}
                            </strong>
                        </div>

                        <div className="history-detail history-detail-address">
                            <span>Address</span>
                            <strong>{displayValue(patient.address)}</strong>
                        </div>
                    </div>
                </section>

                {/* Summary */}
                <section className="history-summary-grid">
                    <div className="history-summary-card">
                        <div className="history-summary-icon">A</div>
                        <div>
                            <span>Total Appointments</span>
                            <strong>{appointmentCount}</strong>
                            <small>Patient appointment records</small>
                        </div>
                    </div>

                    <div className="history-summary-card">
                        <div className="history-summary-icon">P</div>
                        <div>
                            <span>Total Prescriptions</span>
                            <strong>{prescriptionCount}</strong>
                            <small>Available prescription records</small>
                        </div>
                    </div>
                </section>

                {/* Appointment History */}
                <section className="history-section">
                    <div className="history-section-heading">
                        <div>
                            <span className="history-card-label">
                                MEDICAL VISITS
                            </span>
                            <h2>Appointment History</h2>
                            <p>
                                All appointments recorded for this patient.
                            </p>
                        </div>

                        <span className="history-count-badge">
                            {appointmentCount}{" "}
                            {appointmentCount === 1 ? "record" : "records"}
                        </span>
                    </div>

                    {appointments.length === 0 ? (
                        <div className="history-empty">
                            <div className="history-empty-icon">A</div>
                            <h3>No appointments found</h3>
                            <p>
                                Appointment records will appear here when
                                available.
                            </p>
                        </div>
                    ) : (
                        <div className="history-table-wrapper">
                            <table className="history-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Doctor</th>
                                        <th>Department</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Reason</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {appointments.map((item, index) => {
                                        const status = String(
                                            item.status || "unknown"
                                        )
                                            .toLowerCase()
                                            .replace(/[^a-z0-9-]/g, "");

                                        return (
                                            <tr key={item.id ?? index}>
                                                <td>
                                                    <strong className="history-table-id">
                                                        #{displayValue(item.id)}
                                                    </strong>
                                                </td>

                                                <td>
                                                    {displayValue(
                                                        getDoctorName(item.doctor)
                                                    )}
                                                </td>

                                                <td>
                                                    {displayValue(
                                                        typeof item.department ===
                                                            "object"
                                                            ? item.department?.name
                                                            : item.department
                                                    )}
                                                </td>

                                                <td>
                                                    {formatDate(
                                                        item.appointment_date
                                                    )}
                                                </td>

                                                <td>
                                                    {formatTime(
                                                        item.appointment_time
                                                    )}
                                                </td>

                                                <td className="history-reason-cell">
                                                    {displayValue(item.reason)}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`history-status history-status-${status}`}
                                                    >
                                                        <span className="history-status-dot" />
                                                        {displayValue(item.status)}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {appointments.length > 0 && (
                        <div className="history-table-footer">
                            Showing {appointmentCount} appointment{" "}
                            {appointmentCount === 1 ? "record" : "records"}
                        </div>
                    )}
                </section>

                {/* Prescription History */}
                <section className="history-section">
                    <div className="history-section-heading">
                        <div>
                            <span className="history-card-label">
                                MEDICATION RECORDS
                            </span>
                            <h2>Prescription History</h2>
                            <p>
                                Prescriptions and medicine instructions
                                recorded for this patient.
                            </p>
                        </div>

                        <span className="history-count-badge">
                            {prescriptionCount}{" "}
                            {prescriptionCount === 1 ? "record" : "records"}
                        </span>
                    </div>

                    {prescriptions.length === 0 ? (
                        <div className="history-empty">
                            <div className="history-empty-icon">P</div>
                            <h3>No prescriptions found</h3>
                            <p>
                                Prescription records will appear here when
                                available.
                            </p>
                        </div>
                    ) : (
                        <div className="prescription-history-list">
                            {prescriptions.map((prescription, index) => {
                                const medicines = Array.isArray(
                                    prescription.medicines
                                )
                                    ? prescription.medicines
                                    : [];

                                const doctorName = getDoctorName(
                                    prescription.doctor
                                );

                                return (
                                    <article
                                        key={prescription.id ?? index}
                                        className="prescription-history-card"
                                    >
                                        <div className="prescription-history-top">
                                            <div className="prescription-heading">
                                                <span className="history-card-label">
                                                    PRESCRIPTION RECORD
                                                </span>

                                                <h3>
                                                    Prescription #
                                                    {displayValue(
                                                        prescription.id
                                                    )}
                                                </h3>

                                                <p>
                                                    Prescribed by{" "}
                                                    <strong>{doctorName}</strong>
                                                </p>
                                            </div>

                                            <div className="prescription-date">
                                                <span>Created on</span>
                                                <strong>
                                                    {formatDate(
                                                        prescription.created_at ||
                                                            prescription.date
                                                    )}
                                                </strong>
                                            </div>
                                        </div>

                                        <div className="history-diagnosis">
                                            <span>Diagnosis</span>
                                            <p>
                                                {displayValue(
                                                    prescription.diagnosis
                                                )}
                                            </p>
                                        </div>

                                        {medicines.length > 0 ? (
                                            <div className="history-medicine-section">
                                                <h4>Prescribed Medicines</h4>

                                                <div className="history-medicines">
                                                    {medicines.map(
                                                        (medicine, medicineIndex) => (
                                                            <div
                                                                key={
                                                                    medicine.id ??
                                                                    medicineIndex
                                                                }
                                                                className="history-medicine"
                                                            >
                                                                <div className="history-medicine-number">
                                                                    {medicineIndex +
                                                                        1}
                                                                </div>

                                                                <div className="history-medicine-content">
                                                                    <strong>
                                                                        {displayValue(
                                                                            medicine.name ||
                                                                                medicine.medicine_name
                                                                        )}
                                                                    </strong>

                                                                    <div className="history-medicine-info">
                                                                        <span>
                                                                            <small>
                                                                                Dosage
                                                                            </small>
                                                                            {displayValue(
                                                                                medicine.dosage
                                                                            )}
                                                                        </span>

                                                                        <span>
                                                                            <small>
                                                                                Frequency
                                                                            </small>
                                                                            {displayValue(
                                                                                medicine.frequency
                                                                            )}
                                                                        </span>

                                                                        <span>
                                                                            <small>
                                                                                Duration
                                                                            </small>
                                                                            {displayValue(
                                                                                medicine.duration
                                                                            )}
                                                                        </span>
                                                                    </div>

                                                                    {medicine.instructions && (
                                                                        <p className="history-medicine-instructions">
                                                                            Instructions:{" "}
                                                                            {medicine.instructions}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="history-medicine-section">
                                                <h4>Medicine Details</h4>

                                                <div className="history-old-medicine">
                                                    <div>
                                                        <span>Medicine</span>
                                                        <strong>
                                                            {displayValue(
                                                                prescription.medicine ||
                                                                    prescription.medicine_name
                                                            )}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>Dosage</span>
                                                        <strong>
                                                            {displayValue(
                                                                prescription.dosage
                                                            )}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>Frequency</span>
                                                        <strong>
                                                            {displayValue(
                                                                prescription.frequency
                                                            )}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>Duration</span>
                                                        <strong>
                                                            {displayValue(
                                                                prescription.duration
                                                            )}
                                                        </strong>
                                                    </div>

                                                    <div className="history-instructions-row">
                                                        <span>Instructions</span>
                                                        <strong>
                                                            {displayValue(
                                                                prescription.instructions
                                                            )}
                                                        </strong>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Footer */}
                <footer className="history-footer">
                    <div className="history-footer-brand">
                        <span className="history-footer-mark">M</span>
                        <strong>Medicare</strong>
                    </div>

                    <p>Patient medical history</p>
                </footer>
            </div>
        </div>
    );
}

export default PatientHistory;
