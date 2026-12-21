
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./DoctorAppointments.css";

const API_BASE = "http://127.0.0.1:8000/api";

function DoctorAppointments() {
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const getToken = () =>
        localStorage.getItem("access") ||
        localStorage.getItem("access_token");

    const authConfig = () => ({
        headers: {
            Authorization: `Bearer ${getToken()}`,
        },
    });

    const handleLogout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh");
        localStorage.removeItem("refresh_token");
        navigate("/");
    };

    const getRelationText = (value) => {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "-";
        }

        if (
            typeof value === "string" ||
            typeof value === "number"
        ) {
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
                "-"
            );
        }

        return "-";
    };

    const getPatientName = (appointment) =>
        appointment.patient?.name ||
        appointment.patient?.patient_name ||
        appointment.patient?.full_name ||
        appointment.patient_name ||
        getRelationText(appointment.patient);

    const getAppointmentDoctor = (appointment) =>
        appointment.doctor?.doctor_name ||
        appointment.doctor?.name ||
        appointment.doctor?.full_name ||
        appointment.doctor_name ||
        getRelationText(appointment.doctor);

    const getDepartmentName = (appointment) =>
        appointment.department?.name ||
        appointment.department?.department_name ||
        appointment.department_name ||
        getRelationText(appointment.department);

    const getStatusClass = (status) =>
        String(status || "pending")
            .toLowerCase()
            .trim()
            .replace(/[\s_]+/g, "-");

    const getStatusLabel = (status) =>
        String(status || "Pending")
            .replace(/[-_]+/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .replace(/\b\w/g, (character) =>
                character.toUpperCase()
            );

    const getAppointments = async () => {
        const token = getToken();

        if (!token) {
            setError("Login token not found. Please login again.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await axios.get(
                `${API_BASE}/appointment-list/`,
                authConfig()
            );

            const data = response.data;

            if (Array.isArray(data)) {
                setAppointments(data);
            } else if (Array.isArray(data?.results)) {
                setAppointments(data.results);
            } else {
                setAppointments([]);
            }
        } catch (err) {
            console.error(
                "Appointment Error:",
                err.response?.data || err
            );

            if (err.response?.status === 401) {
                handleLogout();
                return;
            }

            setError(
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Failed to load appointments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getAppointments();
    }, []);

    const sidebar = (
        <aside className="doctor-sidebar">
            <Link
                to="/doctor-dashboard"
                className="doctor-sidebar-brand"
            >
                <span className="doctor-brand-mark">✚</span>

                <span className="doctor-brand-text">
                    <strong>Medicare</strong>
                    <small>DOCTOR PANEL</small>
                </span>
            </Link>

            <div className="doctor-menu-title">
                MAIN MENU
            </div>

            <nav className="doctor-menu">
                <Link
                    to="/doctor-dashboard"
                    className="doctor-menu-link"
                >
                    <span className="doctor-menu-icon">⌂</span>
                    <span>Dashboard</span>
                </Link>

                <Link
                    to="/doctor-profile"
                    className="doctor-menu-link"
                >
                    <span className="doctor-menu-icon">◉</span>
                    <span>Profile</span>
                </Link>

                <Link
                    to="/doctor-appointments"
                    className="doctor-menu-link active"
                    aria-current="page"
                >
                    <span className="doctor-menu-icon">▦</span>
                    <span>Appointments</span>
                </Link>

                <Link
                    to="/doctor-consulted"
                    className="doctor-menu-link"
                >
                    <span className="doctor-menu-icon">＋</span>
                    <span>Consulted</span>
                </Link>

                <button
                    type="button"
                    className="doctor-menu-link logout-menu"
                    onClick={handleLogout}
                >
                    <span className="doctor-menu-icon">↪</span>
                    <span>Logout</span>
                </button>
            </nav>

            <div className="doctor-sidebar-footer">
                <span className="doctor-footer-mark">✚</span>
                <span>Hospital Management</span>
            </div>
        </aside>
    );

    return (
        <div className="doctor-layout">
            {sidebar}

            <main className="doctor-main-content">

                {/* Topbar intentionally removed: no doctor name */}

                <section className="appointments-content">

                    <div className="appointments-header">
                        <div className="appointments-heading-text">
                            <span className="appointments-eyebrow">
                                DOCTOR PANEL / APPOINTMENTS
                            </span>

                            <h1>My Appointments</h1>

                            <p>
                                View your patient appointment records
                                in one place.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="appointments-back-btn"
                            onClick={() =>
                                navigate("/doctor-dashboard")
                            }
                        >
                            <span aria-hidden="true">←</span>
                            Back to Dashboard
                        </button>
                    </div>

                    {loading ? (
                        <div className="appointments-state-card">
                            <div className="appointments-spinner" />

                            <h2>Loading Appointments</h2>

                            <p>
                                Please wait while we load your appointment
                                records.
                            </p>
                        </div>
                    ) : error ? (
                        <div className="appointments-error-box">
                            <div className="appointments-state-icon">
                                !
                            </div>

                            <h2>Unable to Load Appointments</h2>

                            <p>{error}</p>

                            <button
                                type="button"
                                className="appointments-retry-btn"
                                onClick={getAppointments}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : appointments.length === 0 ? (
                        <div className="no-appointments">
                            <div className="no-appointments-icon">
                                ▦
                            </div>

                            <h3>No Appointments Found</h3>

                            <p>
                                You currently have no appointments
                                to display.
                            </p>
                        </div>
                    ) : (
                        <div className="appointments-table-card">

                            <div className="appointments-table-heading">
                                <div>
                                    <h2>Appointment Records</h2>

                                    <p>
                                        A list of appointments available
                                        to your account.
                                    </p>
                                </div>

                                <div className="appointments-count">
                                    <span className="appointments-count-dot" />
                                    Total
                                    <strong>
                                        {appointments.length}
                                    </strong>
                                </div>
                            </div>

                            <div className="appointments-table-wrapper">
                                <table className="appointments-table">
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
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {appointments.map((appointment) => {
                                            const patientName =
                                                getPatientName(appointment);

                                            return (
                                                <tr key={appointment.id}>
                                                    <td>
                                                        <span className="appointments-id">
                                                            #{appointment.id}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="appointments-patient">
                                                            <span className="appointments-patient-avatar">
                                                                {patientName
                                                                    .charAt(0)
                                                                    .toUpperCase()}
                                                            </span>

                                                            <span className="appointments-patient-name">
                                                                {patientName}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        {getAppointmentDoctor(
                                                            appointment
                                                        )}
                                                    </td>

                                                    <td>
                                                        {getDepartmentName(
                                                            appointment
                                                        )}
                                                    </td>

                                                    <td>
                                                        <span className="appointments-date">
                                                            {appointment.appointment_date || "-"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className="appointments-time">
                                                            {appointment.appointment_time || "-"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span
                                                            className="appointments-reason"
                                                            title={appointment.reason || ""}
                                                        >
                                                            {appointment.reason || "-"}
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
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <div className="appointments-table-footer">
                                Showing{" "}
                                <strong>{appointments.length}</strong>{" "}
                                appointment
                                {appointments.length !== 1 ? "s" : ""}
                            </div>
                        </div>
                    )}

                    <footer className="doctor-appointments-footer">
                        <strong>✚ Medicare</strong>
                        <span>
                            Doctor Appointment Management
                        </span>
                    </footer>

                </section>
            </main>
        </div>
    );
}

export default DoctorAppointments;
