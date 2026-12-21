
import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./PatientList.css";

const API_URL = "http://127.0.0.1:8000";

function PatientList() {
    const navigate = useNavigate();

    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    // =========================================
    // Role-Based Dashboard Navigation
    // =========================================

    const role = (
        localStorage.getItem("role") || ""
    )
        .trim()
        .toLowerCase();

    const dashboardRoutes = {
        admin: "/admin-dashboard",
        receptionist: "/reception-dashboard",
        doctor: "/doctor-dashboard",
        pharmacist: "/pharmacy-dashboard",
        pharmacy: "/pharmacy-dashboard",
    };

    const dashboardPath = dashboardRoutes[role] || "/";

    // =========================================
    // Get Patients
    // =========================================

    const getPatients = async () => {
        setLoading(true);
        setError("");

        const token =
            localStorage.getItem("access") ||
            localStorage.getItem("access_token");

        if (!token) {
            setError("Please login again to view patients.");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(
                `${API_URL}/api/patient-list/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("Patient List:", response.data);

            const patientData = Array.isArray(response.data)
                ? response.data
                : Array.isArray(response.data?.results)
                ? response.data.results
                : [];

            setPatients(patientData);
        } catch (err) {
            console.error(
                "Patient List Error:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Unable to load patients. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getPatients();
    }, []);

    // =========================================
    // Delete Patient
    // =========================================

    const handleDelete = async (id, patientName) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${
                patientName || "this patient"
            }?`
        );

        if (!confirmed) return;

        const token =
            localStorage.getItem("access") ||
            localStorage.getItem("access_token");

        if (!token) {
            window.alert("Please login again.");
            return;
        }

        try {
            setDeletingId(id);

            await axios.delete(
                `${API_URL}/api/patient/delete/${id}/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setPatients((previous) =>
                previous.filter(
                    (patient) => String(patient.id) !== String(id)
                )
            );

            window.alert("Patient Deleted Successfully");
        } catch (err) {
            console.error(
                "Patient Delete Error:",
                err.response?.data || err
            );

            window.alert(
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Failed to delete patient."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // =========================================
    // Reusable Dashboard Button
    // =========================================

    const DashboardButton = () => (
        <div className="patient-dashboard-row">
            <Link
                to={dashboardPath}
                className="patient-dashboard-button"
            >
                <span>←</span>
                Back to Dashboard
            </Link>
        </div>
    );

    // =========================================
    // Loading State
    // =========================================

    if (loading) {
        return (
            <div className="patient-list-page">
                <main className="patient-list-main">

                    <DashboardButton />

                    <div className="patient-state-card">
                        <div className="patient-spinner" />

                        <h2>Loading Patients</h2>

                        <p>
                            Please wait while patient records are loaded.
                        </p>
                    </div>

                </main>
            </div>
        );
    }

    // =========================================
    // Error State
    // =========================================

    if (error) {
        return (
            <div className="patient-list-page">
                <main className="patient-list-main">

                    <DashboardButton />

                    <div className="patient-state-card">
                        <div className="patient-state-icon">!</div>

                        <h2>Unable to Load Patients</h2>

                        <p>{error}</p>

                        <button
                            type="button"
                            className="patient-retry-btn"
                            onClick={getPatients}
                        >
                            Try Again
                        </button>
                    </div>

                </main>
            </div>
        );
    }

    // =========================================
    // Main Page
    // =========================================

    return (
        <div className="patient-list-page">
            <main className="patient-list-main">

                {/* DASHBOARD BUTTON */}

                <DashboardButton />

                {/* PAGE HEADER */}

                <section className="patient-list-header">
                    <div>
                        <span className="patient-eyebrow">
                            HOSPITAL ERP / PATIENT MANAGEMENT
                        </span>

                        <h1>Patients</h1>

                        <p>
                            View and manage registered patient information.
                        </p>
                    </div>

                    <Link
                        to="/add-patient"
                        className="add-patient-btn"
                    >
                        <span>+</span>
                        Add Patient
                    </Link>
                </section>

                {/* SUMMARY */}

                <section className="patient-summary">

                    <article className="patient-summary-card">
                        <div className="patient-summary-icon">♙</div>

                        <div>
                            <span>Total Patients</span>
                            <strong>{patients.length}</strong>
                            <small>Registered patient records</small>
                        </div>
                    </article>

                    <article className="patient-summary-card">
                        <div className="patient-summary-icon">♡</div>

                        <div>
                            <span>Patient Records</span>
                            <strong>{patients.length}</strong>
                            <small>Available in the directory</small>
                        </div>
                    </article>

                </section>

                {/* PATIENT DIRECTORY */}

                <section className="patient-directory">

                    <div className="patient-directory-heading">
                        <div>
                            <h2>Patient Directory</h2>
                            <p>
                                Patient details and medical history
                            </p>
                        </div>

                        <span className="patient-count-badge">
                            {patients.length}{" "}
                            {patients.length === 1 ? "patient" : "patients"}
                        </span>
                    </div>

                    {/* EMPTY STATE */}

                    {patients.length === 0 ? (
                        <div className="patient-state-card patient-empty">
                            <div className="patient-state-icon">♙</div>

                            <h3>No Patients Found</h3>

                            <p>
                                Add a patient to see their details here.
                            </p>

                            <Link
                                to="/add-patient"
                                className="patient-retry-btn"
                            >
                                + Add Patient
                            </Link>
                        </div>
                    ) : (

                        /* PATIENT CARDS */

                        <div className="patient-grid">
                            {patients.map((patient) => (
                                <article
                                    className="patient-card"
                                    key={patient.id}
                                >

                                    {/* CARD HEADER */}

                                    <div className="patient-card-header">
                                        <div className="patient-avatar">
                                            {String(patient.name || "P")
                                                .trim()
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div className="patient-card-title">
                                            <h2>
                                                {patient.name ||
                                                    "Unnamed Patient"}
                                            </h2>

                                            <span>
                                                Patient ID: {patient.id}
                                            </span>
                                        </div>

                                        <span className="patient-status-dot" />
                                    </div>

                                    {/* PATIENT DETAILS */}

                                    <div className="patient-details">

                                        <div className="patient-detail">
                                            <strong>Age</strong>
                                            <span>
                                                {patient.age ?? "Not provided"}
                                            </span>
                                        </div>

                                        <div className="patient-detail">
                                            <strong>Gender</strong>
                                            <span>
                                                {patient.gender ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                        <div className="patient-detail">
                                            <strong>Phone</strong>
                                            <span>
                                                {patient.phone ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                        <div className="patient-detail">
                                            <strong>Blood Group</strong>
                                            <span className="blood-group">
                                                {patient.blood_group ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                        <div className="patient-detail patient-detail-address">
                                            <strong>Address</strong>
                                            <span>
                                                {patient.address ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                    </div>

                                    {/* MEDICAL HISTORY */}

                                    <div className="patient-history">
                                        <div className="patient-history-heading">
                                            <span>✚</span>
                                            <strong>Medical History</strong>
                                        </div>

                                        <p>
                                            {patient.history ||
                                                "No medical history provided."}
                                        </p>
                                    </div>

                                    {/* ACTIONS */}

                                    <div className="patient-actions">

                                        <Link
                                            to={`/edit-patient/${patient.id}`}
                                            className="patient-edit-btn"
                                        >
                                            <span>✎</span>
                                            Edit Patient
                                        </Link>

                                        <button
                                            type="button"
                                            className="patient-delete-btn"
                                            disabled={
                                                String(deletingId) ===
                                                String(patient.id)
                                            }
                                            onClick={() =>
                                                handleDelete(
                                                    patient.id,
                                                    patient.name
                                                )
                                            }
                                        >
                                            <span>⌫</span>

                                            {String(deletingId) ===
                                            String(patient.id)
                                                ? "Deleting..."
                                                : "Delete"}
                                        </button>

                                    </div>

                                </article>
                            ))}
                        </div>
                    )}

                </section>

                {/* FOOTER */}

                <footer className="patient-list-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Patient Management</span>
                </footer>

            </main>
        </div>
    );
}

export default PatientList;
