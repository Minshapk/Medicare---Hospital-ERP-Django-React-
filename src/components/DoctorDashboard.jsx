
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./DoctorDashboard.css";

const API_BASE = "http://127.0.0.1:8000/api";

// Get list data from API response
const getListData = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;

  return [];
};

// Get appointment status
const getStatus = (appointment) =>
  String(appointment?.status || "pending")
    .trim()
    .toLowerCase();

// Get patient ID
const getPatientId = (appointment) => {
  const patient = appointment?.patient;

  if (patient && typeof patient === "object") {
    return patient.id ?? "";
  }

  return patient ?? "";
};

// Get patient name
const getPatientName = (appointment) =>
  appointment?.patient_name ||
  appointment?.patient?.name ||
  appointment?.patient?.user?.username ||
  (getPatientId(appointment)
    ? `Patient ${getPatientId(appointment)}`
    : "Patient");

// Get patient phone
const getPatientPhone = (appointment) =>
  appointment?.patient_phone ||
  appointment?.patient?.phone ||
  appointment?.patient?.user?.phone ||
  "-";

// Get CSS status class
const getStatusClass = (status) =>
  status.replace(/[^a-z0-9_-]/g, "-");

// Medicare branding
function DoctorBrand() {
  return (
    <div className="doctor-brand">
      <div className="doctor-brand-top">
        <div className="doctor-brand-logo">
          <span aria-hidden="true">✚</span>
        </div>

        <div className="doctor-brand-name">
          <h2>Medicare</h2>
        </div>
      </div>

      <div className="doctor-brand-subtitle">
        DOCTOR PANEL
      </div>
    </div>
  );
}

// Doctor sidebar
function DoctorSidebar({ onLogout }) {
  return (
    <aside className="doctor-sidebar">
      <DoctorBrand />

      <div className="doctor-menu-label">
        MAIN MENU
      </div>

      <nav
        className="doctor-menu"
        aria-label="Doctor navigation"
      >
        <Link
          to="/doctor-dashboard"
          className="doctor-menu-link active"
          aria-current="page"
        >
          <span className="doctor-menu-icon">▦</span>
          <span>Dashboard</span>
        </Link>

        <Link
          to="/doctor-profile"
          className="doctor-menu-link"
        >
          <span className="doctor-menu-icon">♙</span>
          <span>My Profile</span>
        </Link>

        <Link
          to="/doctor-appointments"
          className="doctor-menu-link"
        >
          <span className="doctor-menu-icon">▣</span>
          <span>Appointments</span>
        </Link>

        <Link
          to="/doctor-consulted"
          className="doctor-menu-link"
        >
          <span className="doctor-menu-icon">✚</span>
          <span>Consulted</span>
        </Link>

        <Link
          to="/prescriptions"
          className="doctor-menu-link"
        >
          <span className="doctor-menu-icon">▤</span>
          <span>Prescriptions</span>
        </Link>

        <button
          type="button"
          className="doctor-menu-link doctor-logout"
          onClick={onLogout}
        >
          <span className="doctor-menu-icon">↪</span>
          <span>Logout</span>
        </button>
      </nav>

      <div className="doctor-sidebar-footer">
        <span className="doctor-status-dot" />

        <div>
          <strong>Secure Portal</strong>
          <span>Healthcare management</span>
        </div>
      </div>
    </aside>
  );
}

// Main Doctor Dashboard
function DoctorDashboard() {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [appointmentError, setAppointmentError] =
    useState("");

  // Get JWT token
  const getToken = useCallback(
    () =>
      localStorage.getItem("access") ||
      localStorage.getItem("access_token"),
    []
  );

  // Logout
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

  // Load dashboard data independently
  const loadDashboard = useCallback(async () => {
    const token = getToken();

    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    setLoading(true);
    setError("");
    setAppointmentError("");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    // 1. Load doctor profile
    try {
      const doctorResponse = await axios.get(
        `${API_BASE}/my-doctor-profile/`,
        { headers }
      );

      setDoctor(doctorResponse.data);
    } catch (err) {
      console.error(
        "Doctor Profile Error:",
        err.response?.data || err
      );

      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Failed to load doctor profile."
      );
    }

    // 2. Load appointments separately
    try {
      const appointmentResponse = await axios.get(
        `${API_BASE}/appointment-list/`,
        { headers }
      );

      setAppointments(
        getListData(appointmentResponse)
      );
    } catch (err) {
      console.error(
        "Appointment API Error:",
        err.response?.data || err
      );

      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      if (err.response?.status === 403) {
        setAppointmentError(
          "You do not have permission to access appointments."
        );
      } else {
        setAppointmentError(
          "Unable to load appointments. Please check the appointment API."
        );
      }

      // Do not hide the entire dashboard
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  }, [getToken, handleLogout, navigate]);

  // Load dashboard on mount
  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Search appointments
  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return appointments;

    return appointments.filter((appointment) =>
      [
        getPatientName(appointment),
        getPatientPhone(appointment),
        appointment.reason || "",
      ].some((value) =>
        String(value).toLowerCase().includes(query)
      )
    );
  }, [appointments, search]);

  // Appointment statistics
  const totalAppointments = appointments.length;

  const pendingAppointments = appointments.filter(
    (appointment) =>
      getStatus(appointment) === "pending"
  ).length;

  const consultedAppointments = appointments.filter(
    (appointment) =>
      getStatus(appointment) === "consulted"
  ).length;

  const completedAppointments = appointments.filter(
    (appointment) =>
      getStatus(appointment) === "completed"
  ).length;

  // Open prescription page
  const openPrescription = (appointment) => {
    const patientId = getPatientId(appointment);

    if (!patientId) {
      window.alert(
        "Patient information is missing for this appointment."
      );
      return;
    }

    navigate(
      `/add-prescription?patient=${encodeURIComponent(
        patientId
      )}&appointment=${encodeURIComponent(
        appointment.id ?? ""
      )}`
    );
  };

  // Open patient history
  const openPatientHistory = (appointment) => {
    const patientId = getPatientId(appointment);

    if (!patientId) {
      window.alert(
        "Patient information is missing for this appointment."
      );
      return;
    }

    navigate(
      `/patient-history/${encodeURIComponent(patientId)}`
    );
  };

  // Loading screen
  if (loading) {
    return (
      <div className="doctor-dashboard">
        <aside className="doctor-sidebar">
          <DoctorBrand />
        </aside>

        <main className="doctor-content">
          <section className="doctor-state-card">
            <div className="doctor-loading-spinner" />

            <h2>Loading Doctor Dashboard</h2>

            <p>
              Please wait while we load your profile and appointments.
            </p>
          </section>
        </main>
      </div>
    );
  }

  // Main dashboard
  return (
    <div className="doctor-dashboard">

      <DoctorSidebar onLogout={handleLogout} />

      <main className="doctor-content">

        {/* PAGE HEADING */}

        <header className="doctor-topbar">
          <div className="doctor-topbar-heading">
            <span className="doctor-eyebrow">
              MEDICARE MANAGEMENT SYSTEM
            </span>

            <h1>Doctor Dashboard</h1>

            <p>
              Manage your profile, patient appointments and consultations.
            </p>
          </div>

          <div className="doctor-topbar-actions">
            <Link
              to="/doctor-appointments"
              className="doctor-btn doctor-btn-light"
            >
              ▣ My Appointments
            </Link>

            <Link
              to="/doctor-profile"
              className="doctor-btn doctor-btn-primary"
            >
              ♙ My Profile
            </Link>
          </div>
        </header>

        {/* PROFILE ERROR */}

        {error && (
          <div
            className="doctor-error-banner"
            role="alert"
          >
            <span className="doctor-error-mark">!</span>

            <div className="doctor-error-message">
              <strong>Profile Notice</strong>
              <p>{error}</p>

              <button
                type="button"
                className="doctor-retry-button"
                onClick={loadDashboard}
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* DASHBOARD CONTENT */}

        {!error && (
          <>

            {/* DOCTOR PROFILE */}

            <section className="doctor-profile-panel">
              <div className="doctor-profile-main">

                <div className="doctor-image-wrapper">
                  {doctor?.doctor_image ? (
                    <img
                      src={doctor.doctor_image}
                      alt={doctor?.doctor_name || "Doctor"}
                      className="doctor-image"
                    />
                  ) : (
                    <div className="doctor-image-placeholder">
                      <span>⚕</span>
                    </div>
                  )}
                </div>

                <div className="doctor-profile-details">
                  <span className="doctor-profile-kicker">
                    DOCTOR PROFILE
                  </span>

                  <h2>
                    Dr. {doctor?.doctor_name || "Doctor"}
                  </h2>

                  <p className="doctor-profile-specialisation">
                    {doctor?.specialisation ||
                      "Specialisation not provided"}
                  </p>

                  <div className="doctor-profile-meta">
                    <span className="doctor-meta-chip">
                      ✚ {doctor?.department_name || "Department"}
                    </span>

                    <span className="doctor-meta-chip">
                      ◷ {doctor?.experience ?? 0} years experience
                    </span>
                  </div>
                </div>
              </div>

              <Link
                to="/doctor-profile"
                className="doctor-profile-edit-link"
              >
                View Profile →
              </Link>
            </section>

            {/* APPOINTMENT OVERVIEW */}

            <section className="doctor-section">
              <div className="doctor-section-heading">
                <div>
                  <span className="doctor-section-kicker">
                    OVERVIEW
                  </span>

                  <h2>Appointment Overview</h2>

                  <p>
                    Summary of your appointment records.
                  </p>
                </div>

                <button
                  type="button"
                  className="doctor-refresh-button"
                  onClick={loadDashboard}
                >
                  ↻ Refresh
                </button>
              </div>

              {/* STATISTICS */}

              <div className="doctor-stat-cards">

                <article className="doctor-stat-card">
                  <div className="doctor-stat-card-top">
                    <div className="doctor-stat-icon">▣</div>

                    <span className="doctor-stat-label">
                      APPOINTMENTS
                    </span>
                  </div>

                  <div className="doctor-stat-value">
                    {totalAppointments}
                  </div>

                  <p>Total appointments</p>

                  <Link
                    to="/doctor-appointments"
                    className="doctor-stat-link"
                  >
                    View appointments →
                  </Link>
                </article>

                <article className="doctor-stat-card">
                  <div className="doctor-stat-card-top">
                    <div className="doctor-stat-icon">◷</div>

                    <span className="doctor-stat-label">
                      PENDING
                    </span>
                  </div>

                  <div className="doctor-stat-value">
                    {pendingAppointments}
                  </div>

                  <p>Awaiting attention</p>

                  <Link
                    to="/doctor-appointments"
                    className="doctor-stat-link"
                  >
                    Check requests →
                  </Link>
                </article>

                <article className="doctor-stat-card">
                  <div className="doctor-stat-card-top">
                    <div className="doctor-stat-icon">✚</div>

                    <span className="doctor-stat-label">
                      CONSULTED
                    </span>
                  </div>

                  <div className="doctor-stat-value">
                    {consultedAppointments}
                  </div>

                  <p>Consulted appointments</p>

                  <Link
                    to="/doctor-consulted"
                    className="doctor-stat-link"
                  >
                    View consulted →
                  </Link>
                </article>

                <article className="doctor-stat-card">
                  <div className="doctor-stat-card-top">
                    <div className="doctor-stat-icon">✓</div>

                    <span className="doctor-stat-label">
                      COMPLETED
                    </span>
                  </div>

                  <div className="doctor-stat-value">
                    {completedAppointments}
                  </div>

                  <p>Completed appointments</p>

                  <Link
                    to="/doctor-appointments"
                    className="doctor-stat-link"
                  >
                    View details →
                  </Link>
                </article>

              </div>
            </section>

            {/* QUICK ACTIONS */}

            <section className="doctor-section doctor-quick-section">
              <div className="doctor-section-heading">
                <div>
                  <span className="doctor-section-kicker">
                    SHORTCUTS
                  </span>

                  <h2>Quick Actions</h2>

                  <p>
                    Open your frequently used doctor tools.
                  </p>
                </div>
              </div>

              <div className="doctor-quick-actions">

                <Link
                  to="/doctor-profile"
                  className="doctor-action-card"
                >
                  <div className="doctor-action-icon">♙</div>

                  <div className="doctor-action-text">
                    <h3>My Profile</h3>
                    <p>View your specialisation and details.</p>
                  </div>

                  <span className="doctor-action-arrow">→</span>
                </Link>

                <Link
                  to="/doctor-appointments"
                  className="doctor-action-card"
                >
                  <div className="doctor-action-icon">▣</div>

                  <div className="doctor-action-text">
                    <h3>Appointments</h3>
                    <p>Review appointment requests.</p>
                  </div>

                  <span className="doctor-action-arrow">→</span>
                </Link>

                <Link
                  to="/doctor-consulted"
                  className="doctor-action-card"
                >
                  <div className="doctor-action-icon">✚</div>

                  <div className="doctor-action-text">
                    <h3>Consulted Patients</h3>
                    <p>Access consulted patient records.</p>
                  </div>

                  <span className="doctor-action-arrow">→</span>
                </Link>

              </div>
            </section>

            {/* APPOINTMENT REQUESTS */}

            <section className="doctor-section doctor-appointments-section">

              <div className="doctor-section-heading doctor-appointments-heading">
                <div>
                  <span className="doctor-section-kicker">
                    PATIENT CARE
                  </span>

                  <h2>My Appointment Requests</h2>

                  <p>
                    Search appointments and open prescriptions or patient history.
                  </p>
                </div>

                <Link
                  to="/doctor-appointments"
                  className="doctor-view-all-link"
                >
                  View All →
                </Link>
              </div>

              <div className="doctor-appointment-card">

                {/* TOOLBAR */}

                <div className="doctor-appointment-toolbar">

                  <div className="doctor-appointment-toolbar-title">
                    <div className="doctor-appointment-toolbar-icon">
                      ▣
                    </div>

                    <div>
                      <h3>Appointment Records</h3>

                      <p>
                        {filteredAppointments.length} appointment
                        {filteredAppointments.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="doctor-search-wrapper">
                    <span>⌕</span>

                    <input
                      type="search"
                      className="doctor-appointment-search"
                      placeholder="Search patient..."
                      aria-label="Search patient name, phone or reason"
                      value={search}
                      onChange={(e) =>
                        setSearch(e.target.value)
                      }
                    />

                    {search && (
                      <button
                        type="button"
                        className="doctor-clear-search"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                      >
                        ×
                      </button>
                    )}
                  </div>

                </div>

                {/* APPOINTMENT API NOTICE */}

                {appointmentError && (
                  <div
                    className="doctor-error-banner"
                    role="alert"
                  >
                    <span className="doctor-error-mark">!</span>

                    <div className="doctor-error-message">
                      <strong>Appointment Notice</strong>
                      <p>{appointmentError}</p>

                      <button
                        type="button"
                        className="doctor-retry-button"
                        onClick={loadDashboard}
                      >
                        Retry
                      </button>
                    </div>
                  </div>
                )}

                {/* APPOINTMENT TABLE */}

                <div className="doctor-table-wrapper">
                  <table className="doctor-appointment-table">

                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Patient</th>
                        <th>Phone</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredAppointments.length === 0 ? (

                        <tr>
                          <td
                            colSpan="8"
                            className="doctor-no-appointments"
                          >
                            <div className="doctor-empty-icon">
                              ▣
                            </div>

                            <strong>
                              {search
                                ? "No matching appointments"
                                : appointmentError
                                  ? "Appointments unavailable"
                                  : "No appointments found"}
                            </strong>

                            <span>
                              {search
                                ? "Try a different search term."
                                : appointmentError
                                  ? "Please try again after checking the connection."
                                  : "Appointment records will appear here when booked."}
                            </span>
                          </td>
                        </tr>

                      ) : (

                        filteredAppointments.map(
                          (appointment, index) => {

                            const patientName =
                              getPatientName(appointment);

                            const patientPhone =
                              getPatientPhone(appointment);

                            const status =
                              getStatus(appointment);

                            const patientId =
                              getPatientId(appointment);

                            return (
                              <tr
                                key={appointment.id ?? index}
                              >
                                <td>
                                  <span className="doctor-row-number">
                                    {index + 1}
                                  </span>
                                </td>

                                <td>
                                  <div className="doctor-patient-cell">
                                    <div className="doctor-patient-avatar">
                                      {String(patientName)
                                        .charAt(0)
                                        .toUpperCase()}
                                    </div>

                                    <strong>
                                      {patientName}
                                    </strong>
                                  </div>
                                </td>

                                <td>{patientPhone}</td>

                                <td>
                                  {appointment.appointment_date || "-"}
                                </td>

                                <td>
                                  {appointment.appointment_time || "-"}
                                </td>

                                <td>
                                  <span
                                    className="doctor-reason-text"
                                    title={appointment.reason || ""}
                                  >
                                    {appointment.reason || "-"}
                                  </span>
                                </td>

                                <td>
                                  <span
                                    className={`doctor-status-badge doctor-status-${getStatusClass(
                                      status
                                    )}`}
                                  >
                                    {status.replace(/-/g, " ")}
                                  </span>
                                </td>

                                <td>
                                  <div className="doctor-row-actions">

                                    <button
                                      type="button"
                                      className="doctor-prescription-button"
                                      onClick={() =>
                                        openPrescription(appointment)
                                      }
                                      disabled={!patientId}
                                    >
                                      ＋ Prescription
                                    </button>

                                    <button
                                      type="button"
                                      className="doctor-history-button"
                                      onClick={() =>
                                        openPatientHistory(appointment)
                                      }
                                      disabled={!patientId}
                                    >
                                      ▤ History
                                    </button>

                                  </div>
                                </td>
                              </tr>
                            );
                          }
                        )

                      )}
                    </tbody>

                  </table>
                </div>

                {/* TABLE FOOTER */}

                <div className="doctor-table-footer">
                  <span>
                    Showing {filteredAppointments.length} of{" "}
                    {appointments.length} appointments
                  </span>

                  <Link to="/doctor-appointments">
                    Manage appointments →
                  </Link>
                </div>

              </div>
            </section>

            {/* WELCOME PANEL */}

            <section className="doctor-info-panel">
              <div className="doctor-info-icon">✚</div>

              <div className="doctor-info-text">
                <h3>
                  Welcome to Medicare Doctor Portal
                </h3>

                <p>
                  Keep track of appointment requests, review patient history
                  and manage prescriptions from your dashboard.
                </p>
              </div>

              <Link
                to="/doctor-appointments"
                className="doctor-info-link"
              >
                Appointments →
              </Link>
            </section>

          </>
        )}

        {/* FOOTER */}

        <footer className="doctor-footer">
          <span>
            © {new Date().getFullYear()} Medicare Hospital Management System
          </span>

          <span>Doctor Portal</span>
        </footer>

      </main>
    </div>
  );
}

export default DoctorDashboard;
