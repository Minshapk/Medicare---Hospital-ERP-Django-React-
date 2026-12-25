
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./AppointmentList.css";

const API_BASE = "http://127.0.0.1:8000/api";

function AdminAppointmentList() {
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    const getToken = () =>
        localStorage.getItem("access") ||
        localStorage.getItem("access_token");

    const getAuthConfig = () => ({
        headers: {
            Authorization: `Bearer ${getToken()}`,
        },
    });

    const handleSessionExpired = useCallback(() => {
        localStorage.removeItem("access");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh");
        localStorage.removeItem("refresh_token");

        navigate("/");
    }, [navigate]);

    // Convert API relationship fields into safe display text
    const getRelationText = (value, fallback = "-") => {
        if (value === null || value === undefined || value === "") {
            return fallback;
        }

        if (typeof value === "string" || typeof value === "number") {
            return String(value);
        }

        if (typeof value === "object") {
            return (
                value.name ||
                value.patient_name ||
                value.doctor_name ||
                value.department_name ||
                value.full_name ||
                value.username ||
                value.title ||
                fallback
            );
        }

        return fallback;
    };

    const getPatientName = (appointment) => {
        return (
            appointment.patient?.name ||
            appointment.patient?.patient_name ||
            appointment.patient?.full_name ||
            appointment.patient_name ||
            getRelationText(appointment.patient, "") ||
            "-"
        );
    };

    const getDoctorName = (appointment) => {
        return (
            appointment.doctor?.doctor_name ||
            appointment.doctor?.name ||
            appointment.doctor?.full_name ||
            appointment.doctor_name ||
            getRelationText(appointment.doctor, "") ||
            "-"
        );
    };

    const getDepartmentName = (appointment) => {
        return (
            appointment.department?.name ||
            appointment.department?.department_name ||
            appointment.department_name ||
            getRelationText(appointment.department, "") ||
            "-"
        );
    };

    const getStatusLabel = (status) => {
        return String(status || "Pending")
            .replace(/[-_]+/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .replace(/\b\w/g, (character) => character.toUpperCase());
    };

    const getStatusClass = (status) => {
        const normalized = String(status || "pending")
            .toLowerCase()
            .trim()
            .replace(/[\s_]+/g, "-");

        if (["completed", "confirmed", "approved"].includes(normalized)) {
            return "appointment-status-success";
        }

        if (["cancelled", "canceled", "rejected"].includes(normalized)) {
            return "appointment-status-danger";
        }

        if (["in-progress", "inprogress"].includes(normalized)) {
            return "appointment-status-progress";
        }

        return "appointment-status-pending";
    };

    // Load appointments
    const getAppointments = useCallback(async () => {
        const token = getToken();

        if (!token) {
            handleSessionExpired();
            return;
        }

        setLoading(true);
        setErrorMessage("");

        try {
            const response = await axios.get(
                `${API_BASE}/appointment-list/`,
                getAuthConfig()
            );

            const data = response.data;

            if (Array.isArray(data)) {
                setAppointments(data);
            } else if (Array.isArray(data?.results)) {
                setAppointments(data.results);
            } else {
                setAppointments([]);
            }
        } catch (error) {
            console.error(
                "Appointment List Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                handleSessionExpired();
            } else {
                setErrorMessage(
                    "Unable to load appointments. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    }, [handleSessionExpired]);

    useEffect(() => {
        getAppointments();
    }, [getAppointments]);

    // Delete appointment
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this appointment?"
        );

        if (!confirmed) return;

        const token = getToken();

        if (!token) {
            handleSessionExpired();
            return;
        }

        setDeletingId(id);
        setErrorMessage("");

        try {
            await axios.delete(
                `${API_BASE}/appointment/delete/${id}/`,
                getAuthConfig()
            );

            setAppointments((previous) =>
                previous.filter((appointment) => appointment.id !== id)
            );
        } catch (error) {
            console.error(
                "Delete Appointment Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                handleSessionExpired();
            } else {
                setErrorMessage(
                    "Unable to delete appointment. Please try again."
                );
            }
        } finally {
            setDeletingId(null);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="appointment-list-page">
                <main className="appointment-list-main">
                    <div className="appointment-list-navigation">
                        <Link
                            to="/admin-dashboard"
                            className="appointment-dashboard-button"
                        >
                            <span aria-hidden="true">←</span>
                            Back to Dashboard
                        </Link>
                    </div>

                    <div className="appointment-loading-card">
                        <div
                            className="appointment-loading-spinner"
                            aria-label="Loading"
                        />

                        <h2>Loading Appointments</h2>

                        <p>
                            Please wait while we retrieve appointment details.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="appointment-list-page">
            <main className="appointment-list-main">

                {/* NAVIGATION */}
                <div className="appointment-list-navigation">
                    <Link
                        to="/admin-dashboard"
                        className="appointment-dashboard-button"
                    >
                        <span aria-hidden="true">←</span>
                        Back to Dashboard
                    </Link>

                    <Link
                        to="/admin-add-appointment"
                        className="appointment-add-button"
                    >
                        <span aria-hidden="true">+</span>
                        Add Appointment
                    </Link>
                </div>

                {/* PAGE HEADING */}
                <section className="appointment-page-header">
                    <div>
                        <span className="appointment-eyebrow">
                            HOSPITAL ERP / APPOINTMENT MANAGEMENT
                        </span>

                        <h1>Appointments</h1>

                        <p>
                            Manage and monitor patient appointments from one
                            place.
                        </p>
                    </div>

                    <div className="appointment-total-badge">
                        <span className="appointment-total-dot" />

                        <span>Total Appointments</span>

                        <strong>{appointments.length}</strong>
                    </div>
                </section>

                {/* APPOINTMENT LIST CARD */}
                <section className="appointment-table-card">
                    <div className="appointment-table-card-header">
                        <div>
                            <h2>Appointment List</h2>

                            <p>
                                View appointment details, edit records, or
                                remove appointments.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="appointment-refresh-button"
                            onClick={getAppointments}
                        >
                            <span aria-hidden="true">↻</span>
                            Refresh
                        </button>
                    </div>

                    {/* ERROR MESSAGE */}
                    {errorMessage && (
                        <div
                            role="alert"
                            style={{
                                margin: "16px 20px",
                                padding: "12px 14px",
                                color: "#52686a",
                                background: "#f3f8f8",
                                border: "1px solid #e2eceb",
                                borderRadius: "8px",
                                fontSize: "12px",
                            }}
                        >
                            {errorMessage}

                            <button
                                type="button"
                                onClick={getAppointments}
                                style={{
                                    marginLeft: "12px",
                                    padding: "5px 9px",
                                    color: "#06685f",
                                    background: "#e8f7f4",
                                    border: "1px solid #cfe4e0",
                                    borderRadius: "5px",
                                    cursor: "pointer",
                                    fontWeight: 700,
                                }}
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* EMPTY STATE */}
                    {appointments.length === 0 ? (
                        <div className="appointment-empty-state">
                            <div className="appointment-empty-icon">
                                <svg
                                    viewBox="0 0 48 48"
                                    width="40"
                                    height="40"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <rect
                                        x="8"
                                        y="11"
                                        width="32"
                                        height="29"
                                        rx="5"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    />

                                    <path
                                        d="M16 7V15M32 7V15M8 20H40"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />

                                    <path
                                        d="M18 28H30M24 22V34"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </div>

                            <h3>No Appointments Found</h3>

                            <p>
                                No appointments have been created yet. Add an
                                appointment to get started.
                            </p>

                            <Link
                                to="/admin-add-appointment"
                                className="appointment-empty-add-button"
                            >
                                <span aria-hidden="true">+</span>
                                Add Appointment
                            </Link>
                        </div>
                    ) : (
                        /* APPOINTMENTS TABLE */
                        <div className="appointment-table-wrapper">
                            <table className="appointment-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Patient</th>
                                        <th>Doctor</th>
                                        <th>Department</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Reason</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {appointments.map((appointment) => {
                                        const patientName =
                                            getPatientName(appointment);

                                        return (
                                            <tr key={appointment.id}>
                                                <td>
                                                    <span className="appointment-id">
                                                        #{appointment.id}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="appointment-person">
                                                        <div className="appointment-person-avatar">
                                                            {patientName
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>

                                                        <span className="appointment-person-name">
                                                            {patientName}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    {getDoctorName(appointment)}
                                                </td>

                                                <td>
                                                    {getDepartmentName(
                                                        appointment
                                                    )}
                                                </td>

                                                <td>
                                                    <span className="appointment-date-text">
                                                        {appointment.appointment_date ||
                                                            "-"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className="appointment-time-text">
                                                        {appointment.appointment_time ||
                                                            "-"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className="appointment-reason"
                                                        title={
                                                            appointment.reason ||
                                                            ""
                                                        }
                                                    >
                                                        {appointment.reason ||
                                                            "-"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`appointment-status ${getStatusClass(
                                                            appointment.status
                                                        )}`}
                                                    >
                                                        {getStatusLabel(
                                                            appointment.status
                                                        )}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="appointment-action-buttons">
                                                        <Link
                                                            to={`/admin-edit-appointment/${appointment.id}`}
                                                            className="appointment-edit-button"
                                                            aria-label={`Edit appointment ${appointment.id}`}
                                                        >
                                                            Edit
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            className="appointment-delete-button"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    appointment.id
                                                                )
                                                            }
                                                            disabled={
                                                                deletingId ===
                                                                appointment.id
                                                            }
                                                            aria-label={`Delete appointment ${appointment.id}`}
                                                        >
                                                            {deletingId ===
                                                            appointment.id
                                                                ? "Deleting..."
                                                                : "Delete"}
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
                    {appointments.length > 0 && (
                        <div className="appointment-table-footer">
                            <span>
                                Showing{" "}
                                <strong>{appointments.length}</strong>{" "}
                                appointment
                                {appointments.length !== 1 ? "s" : ""}
                            </span>

                            <span className="appointment-footer-indicator">
                                <span />
                                Appointment records
                            </span>
                        </div>
                    )}
                </section>

                {/* PAGE FOOTER */}
                <footer className="appointment-page-footer">
                    <strong>✚ Medicare</strong>
                    <span>Appointment Management</span>
                </footer>

            </main>
        </div>
    );
}

export default AdminAppointmentList;
