
import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./DoctorConsulted.css";

const API_BASE = "http://127.0.0.1:8000/api";
const CONSULTED_API = `${API_BASE}/doctor-consulted/`;
const PROFILE_API = `${API_BASE}/my-doctor-profile/`;

const getToken = () =>
    localStorage.getItem("access") ||
    localStorage.getItem("access_token");

const getList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
};

const displayValue = (value) => {
    if (value === null || value === undefined || value === "") {
        return "-";
    }

    return value;
};

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatTime = (value) => {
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
};

const getDoctorName = (doctor) => {
    if (!doctor) return "-";
    if (typeof doctor === "string") return doctor;

    return (
        doctor.name ||
        doctor.doctor_name ||
        doctor.full_name ||
        "-"
    );
};

const getDepartmentName = (department) => {
    if (!department) return "-";
    if (typeof department === "string") return department;

    return (
        department.name ||
        department.department_name ||
        "-"
    );
};

function DoctorConsulted() {
    const navigate = useNavigate();

    const [doctorName, setDoctorName] = useState("Doctor");
    const [consultedPatients, setConsultedPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadData = useCallback(async (isRefresh = false) => {
        const token = getToken();

        if (!token) {
            setError("Login token not found. Please log in again.");
            setLoading(false);
            setRefreshing(false);
            return;
        }

        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        const config = {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        };

        try {
            const [consultedResult, profileResult] =
                await Promise.allSettled([
                    axios.get(CONSULTED_API, config),
                    axios.get(PROFILE_API, config),
                ]);

            if (consultedResult.status === "fulfilled") {
                setConsultedPatients(
                    getList(consultedResult.value.data)
                );
            } else {
                const requestError = consultedResult.reason;
                const status = requestError?.response?.status;

                setConsultedPatients([]);

                setError(
                    status === 401
                        ? "Your session has expired. Please log in again."
                        : requestError?.response?.data?.detail ||
                          requestError?.response?.data?.error ||
                          "Failed to load consultation records. Please try again."
                );
            }

            if (profileResult.status === "fulfilled") {
                const profile = profileResult.value.data;

                setDoctorName(
                    profile?.doctor_name ||
                    profile?.name ||
                    profile?.full_name ||
                    "Doctor"
                );
            }
        } catch (requestError) {
            console.error(
                "Consulted Load Error:",
                requestError?.response?.data || requestError
            );

            setError("Failed to load consultation records.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadData();

    }, [loadData]);

    const filteredPatients = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        if (!query) return consultedPatients;

        return consultedPatients.filter((item) => {
            const patient = item.patient || {};

            const searchable = [
                item.id,
                patient.id,
                patient.name,
                patient.age,
                patient.gender,
                patient.phone,
                patient.address,
                getDoctorName(item.doctor),
                getDepartmentName(item.department),
                item.appointment_date,
                item.appointment_time,
                item.reason,
                item.status,
            ];

            return searchable.some((value) =>
                String(value ?? "").toLowerCase().includes(query)
            );
        });
    }, [consultedPatients, searchTerm]);

    const handleBack = () => {
        if (window.history.state?.idx > 0) {
            navigate(-1);
        } else {
            navigate("/doctor-dashboard");
        }
    };

    const handlePatientHistory = (patientId) => {
        if (!patientId) {
            setError("Patient ID is not available for this record.");
            return;
        }

        navigate(`/patient-history/${patientId}`);
    };

    const handleAddPrescription = (item) => {
        const patient = item.patient || {};

        if (!patient.id) {
            setError("Patient ID is not available for this record.");
            return;
        }

        if (!item.id) {
            setError("Appointment ID is not available for this record.");
            return;
        }

        navigate("/add-prescription", {
            state: {
                patientId: patient.id,
                patientName: patient.name || "",
                appointmentId: item.id,
            },
        });
    };

    const handleLogout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh");
        localStorage.removeItem("refresh_token");

        navigate("/");
    };

    const handleRefresh = () => {
        loadData(true);
    };

    if (loading) {
        return (
            <main className="consulted-page">
                <div className="consulted-container">
                    <div className="consulted-state-card">
                        <span className="consulted-loader" />
                        <h2>Loading consultations</h2>
                        <p>
                            Please wait while records are retrieved.
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="consulted-page">
            <div className="consulted-container">

                {/* Page Header */}
                <header className="consulted-page-heading">

                    <button
                        type="button"
                        className="consulted-back-btn"
                        onClick={handleBack}
                    >
                        <span aria-hidden="true">←</span>
                        Back
                    </button>

                    <div className="consulted-heading-content">
                        <span className="consulted-eyebrow">
                            MEDICARE / CONSULTATION RECORDS
                        </span>

                        <h1>Consulted</h1>

                        <p>
                            Welcome, {doctorName}. View your completed
                            consultation records and patient details.
                        </p>
                    </div>

                    <div className="consulted-heading-actions">
                        <button
                            type="button"
                            className="consulted-refresh-btn"
                            onClick={handleRefresh}
                            disabled={refreshing}
                        >
                            <span aria-hidden="true">↻</span>
                            {refreshing ? "Refreshing..." : "Refresh"}
                        </button>

                        <button
                            type="button"
                            className="consulted-logout-btn"
                            onClick={handleLogout}
                        >
                            Log out
                        </button>
                    </div>
                </header>

                {/* Error Message */}
                {error && (
                    <div className="consulted-alert" role="alert">
                        <span className="consulted-alert-icon">!</span>

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            aria-label="Dismiss message"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Summary Cards */}
                <section className="consulted-summary-grid">

                    <div className="consulted-summary-card">
                        <div className="consulted-summary-icon">
                            C
                        </div>

                        <div className="consulted-summary-info">
                            <span>Total Consulted</span>
                            <strong>{consultedPatients.length}</strong>
                            <small>
                                Completed consultation records
                            </small>
                        </div>
                    </div>

                    <div className="consulted-summary-card">
                        <div className="consulted-summary-icon">
                            P
                        </div>

                        <div className="consulted-summary-info">
                            <span>Matching Records</span>
                            <strong>{filteredPatients.length}</strong>
                            <small>
                                Records matching your search
                            </small>
                        </div>
                    </div>

                </section>

                {/* Search */}
                <section className="consulted-search-panel">
                    <div className="consulted-search-heading">
                        <h2>Consultation Records</h2>
                        <p>
                            Search and review completed consultations.
                        </p>
                    </div>

                    <div className="consulted-search-row">
                        <div className="consulted-search-box">
                            <span
                                className="consulted-search-icon"
                                aria-hidden="true"
                            >
                                ⌕
                            </span>

                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                placeholder="Search by patient, ID, phone, department..."
                                aria-label="Search consultation records"
                            />

                            {searchTerm && (
                                <button
                                    type="button"
                                    className="consulted-clear-search"
                                    onClick={() => setSearchTerm("")}
                                    aria-label="Clear search"
                                >
                                    ×
                                </button>
                            )}
                        </div>

                        <span className="consulted-result-count">
                            {filteredPatients.length}{" "}
                            {filteredPatients.length === 1
                                ? "record"
                                : "records"}
                        </span>
                    </div>
                </section>

                {/* Consultation Records */}
                <section className="consulted-records-section">
                    {filteredPatients.length === 0 ? (
                        <div className="consulted-empty-state">
                            <div className="consulted-empty-icon">
                                C
                            </div>

                            <h3>
                                {searchTerm
                                    ? "No matching records"
                                    : "No completed consultations"}
                            </h3>

                            <p>
                                {searchTerm
                                    ? "Try another patient name, ID, phone number or department."
                                    : "Completed consultation records will appear here when available."}
                            </p>

                            {searchTerm && (
                                <button
                                    type="button"
                                    className="consulted-empty-reset"
                                    onClick={() => setSearchTerm("")}
                                >
                                    Clear search
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="consulted-record-list">
                            {filteredPatients.map((item, index) => {
                                const patient = item.patient || {};
                                const patientId = patient.id;

                                return (
                                    <article
                                        className="consulted-record-card"
                                        key={item.id ?? index}
                                    >

                                        {/* Patient Header */}
                                        <div className="consulted-record-top">
                                            <div className="consulted-patient-avatar">
                                                {String(patient.name || "P")
                                                    .trim()
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>

                                            <div className="consulted-patient-heading">
                                                <span className="consulted-record-label">
                                                    PATIENT RECORD
                                                </span>

                                                <h3>
                                                    {displayValue(
                                                        patient.name || "Patient"
                                                    )}
                                                </h3>

                                                <p>
                                                    Patient ID:{" "}
                                                    <strong>
                                                        {displayValue(patientId)}
                                                    </strong>
                                                </p>
                                            </div>

                                            <span className="consulted-status-badge">
                                                <span className="consulted-status-dot" />
                                                Completed
                                            </span>
                                        </div>

                                        {/* Details */}
                                        <div className="consulted-details-grid">
                                            <div className="consulted-detail">
                                                <span>Age</span>
                                                <strong>
                                                    {patient.age !== null &&
                                                    patient.age !== undefined &&
                                                    patient.age !== ""
                                                        ? `${patient.age} years`
                                                        : "-"}
                                                </strong>
                                            </div>

                                            <div className="consulted-detail">
                                                <span>Gender</span>
                                                <strong>
                                                    {displayValue(patient.gender)}
                                                </strong>
                                            </div>

                                            <div className="consulted-detail">
                                                <span>Phone Number</span>
                                                <strong>
                                                    {displayValue(patient.phone)}
                                                </strong>
                                            </div>

                                            <div className="consulted-detail">
                                                <span>Department</span>
                                                <strong>
                                                    {getDepartmentName(
                                                        item.department
                                                    )}
                                                </strong>
                                            </div>

                                            <div className="consulted-detail">
                                                <span>Consultation Date</span>
                                                <strong>
                                                    {formatDate(
                                                        item.appointment_date
                                                    )}
                                                </strong>
                                            </div>

                                            <div className="consulted-detail">
                                                <span>Consultation Time</span>
                                                <strong>
                                                    {formatTime(
                                                        item.appointment_time
                                                    )}
                                                </strong>
                                            </div>
                                        </div>

                                        {/* Address */}
                                        <div className="consulted-info-block">
                                            <span>Address</span>
                                            <p>
                                                {displayValue(patient.address)}
                                            </p>
                                        </div>

                                        {/* Consultation Reason */}
                                        <div className="consulted-info-block consulted-reason-block">
                                            <span>Consultation Reason</span>
                                            <p>
                                                {displayValue(item.reason)}
                                            </p>
                                        </div>

                                        {/* Card Footer */}
                                        <div className="consulted-record-footer">
                                            <span className="consulted-appointment-id">
                                                Appointment ID:{" "}
                                                <strong>
                                                    {displayValue(item.id)}
                                                </strong>
                                            </span>

                                            <div className="consulted-record-actions">
                                                <button
                                                    type="button"
                                                    className="consulted-history-btn"
                                                    onClick={() =>
                                                        handlePatientHistory(
                                                            patientId
                                                        )
                                                    }
                                                >
                                                    View Patient History
                                                    <span aria-hidden="true">
                                                        →
                                                    </span>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="consulted-prescription-btn"
                                                    onClick={() =>
                                                        handleAddPrescription(item)
                                                    }
                                                >
                                                    Add Prescription
                                                    <span aria-hidden="true">
                                                        +
                                                    </span>
                                                </button>
                                            </div>
                                        </div>

                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Footer */}
                <footer className="consulted-footer">
                    <div className="consulted-footer-brand">
                        <span className="consulted-footer-mark">
                            M
                        </span>
                        <strong>Medicare</strong>
                    </div>

                    <p>Completed consultation records</p>
                </footer>

            </div>
        </main>
    );
}

export default DoctorConsulted;
