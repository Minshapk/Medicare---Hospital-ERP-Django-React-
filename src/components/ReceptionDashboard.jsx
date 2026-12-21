
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./ReceptionDashboard.css";

const API_BASE = "http://127.0.0.1:8000/api";

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getListData = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
};

const getAuthHeaders = () => {
  const token =
    localStorage.getItem("access") ||
    localStorage.getItem("access_token");

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
};

const getDateOnly = (value) => {
  if (!value) return "";

  const text = String(value);

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return text.slice(0, 10);
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function ReceptionDashboard() {
  const navigate = useNavigate();

  const [totalPatients, setTotalPatients] = useState(0);
  const [todayAppointments, setTodayAppointments] = useState(0);
  const [newRegistrations, setNewRegistrations] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    [
      "access",
      "access_token",
      "refresh",
      "refresh_token",
      "role",
      "username",
    ].forEach((key) => localStorage.removeItem(key));

    navigate("/", { replace: true });
  };

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const headers = getAuthHeaders();

      const [patientResponse, appointmentResponse] = await Promise.all([
        axios.get(`${API_BASE}/patient-list/`, { headers }),
        axios.get(`${API_BASE}/appointment-list/`, { headers }),
      ]);

      const patients = getListData(patientResponse);
      const appointments = getListData(appointmentResponse);
      const today = getTodayDate();

      const todaysAppointments = appointments.filter((appointment) => {
        const appointmentDate =
          appointment.appointment_date ||
          appointment.date ||
          appointment.appointment_datetime;

        return getDateOnly(appointmentDate) === today;
      });

      const todaysRegistrations = patients.filter((patient) => {
        const registrationDate =
          patient.created_at ||
          patient.created ||
          patient.date_joined ||
          patient.registration_date;

        return getDateOnly(registrationDate) === today;
      });

      setTotalPatients(patients.length);
      setTodayAppointments(todaysAppointments.length);
      setNewRegistrations(todaysRegistrations.length);
    } catch (err) {
      console.error("Reception dashboard error:", err);

      if (err.response?.status === 401) {
        setError("Session expired. Please log in again.");
      } else if (err.response?.status === 403) {
        setError("You do not have permission to view this dashboard.");
      } else {
        setError(
          "Unable to load dashboard data. Please check your backend connection."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return (
    <div className="reception-dashboard">
      {/* Sidebar */}
      <aside className="reception-sidebar">
        <div className="reception-brand">
          <div className="reception-brand-top">
            <div className="reception-brand-logo">
              <span aria-hidden="true">✚</span>
            </div>

            <div className="reception-brand-name">
              <h2>Medicare</h2>
            </div>
          </div>

          {/* Small panel label under the brand */}
          <div className="reception-brand-subtitle">
            RECEPTIONIST PANEL
          </div>
        </div>

        <div className="reception-menu-label">MAIN MENU</div>

        <nav className="reception-menu">
          <Link
            to="/reception-dashboard"
            className="reception-menu-link active"
          >
            <span className="reception-menu-icon">▦</span>
            <span>Dashboard</span>
          </Link>

          <Link to="/add-patient" className="reception-menu-link">
            <span className="reception-menu-icon">＋</span>
            <span>Add Patient</span>
          </Link>

          <Link to="/patients" className="reception-menu-link">
            <span className="reception-menu-icon">♙</span>
            <span>Patient List</span>
          </Link>

          {/* Doctors */}
          <Link to="/reception-doctors" className="reception-menu-link">
            <span className="reception-menu-icon">⚕</span>
            <span>Doctors</span>
          </Link>

          <Link to="/add-appointment" className="reception-menu-link">
            <span className="reception-menu-icon">▣</span>
            <span>Add Appointment</span>
          </Link>

          <Link to="/appointments" className="reception-menu-link">
            <span className="reception-menu-icon">▤</span>
            <span>Appointments</span>
          </Link>

          <Link to="/billing" className="reception-menu-link">
            <span className="reception-menu-icon">₹</span>
            <span>Billing</span>
          </Link>

          <button
            type="button"
            className="reception-menu-link reception-logout"
            onClick={handleLogout}
          >
            <span className="reception-menu-icon">↪</span>
            <span>Logout</span>
          </button>
        </nav>

        <div className="reception-sidebar-footer">
          <span className="reception-status-dot"></span>
          <span>Secure Portal</span>
        </div>
      </aside>

      {/* Main content */}
      <main className="reception-content">
        <header className="reception-topbar">
          <div className="reception-topbar-heading">
            <span className="reception-eyebrow">
              MEDICARE MANAGEMENT SYSTEM
            </span>

            <h1>Reception Dashboard</h1>

            <p>
              Manage patient registrations, appointments and billing.
            </p>
          </div>

          <div className="reception-topbar-actions">
            <Link
              to="/appointments"
              className="reception-btn reception-btn-light"
            >
              <span aria-hidden="true">▣</span>
              Appointments
            </Link>

            <Link
              to="/add-patient"
              className="reception-btn reception-btn-primary"
            >
              <span aria-hidden="true">＋</span>
              Add Patient
            </Link>
          </div>
        </header>

        {error && (
          <div className="reception-dashboard-error" role="alert">
            <span className="reception-error-icon">!</span>

            <div>
              <strong>Dashboard notice</strong>
              <p>{error}</p>

              <button
                type="button"
                onClick={loadDashboardData}
                className="reception-retry-btn"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <section className="reception-loading-card">
            <div className="reception-spinner"></div>
            <h2>Loading dashboard</h2>
            <p>Please wait while we fetch the latest information.</p>
          </section>
        ) : (
          <>
            {/* Dashboard overview */}
            <section className="reception-section">
              <div className="reception-section-heading">
                <div>
                  <span className="reception-section-kicker">
                    OVERVIEW
                  </span>

                  <h2>Dashboard Overview</h2>

                  <p>
                    Here is the current summary of reception activity.
                  </p>
                </div>

                <button
                  type="button"
                  className="reception-refresh-btn"
                  onClick={loadDashboardData}
                  title="Refresh dashboard data"
                >
                  <span aria-hidden="true">↻</span>
                  Refresh
                </button>
              </div>

              <div className="reception-cards">
                {/* Total patients */}
                <article className="reception-card patients-card">
                  <div className="reception-card-top">
                    <div className="reception-card-icon">
                      <span aria-hidden="true">♙</span>
                    </div>

                    <span className="reception-card-label">
                      ALL PATIENTS
                    </span>
                  </div>

                  <div className="reception-card-value">
                    {totalPatients}
                  </div>

                  <p className="reception-card-description">
                    Total registered patients
                  </p>

                  <Link
                    to="/patients"
                    className="reception-card-link"
                  >
                    View patients <span aria-hidden="true">→</span>
                  </Link>
                </article>

                {/* Today's appointments */}
                <article className="reception-card appointments-card">
                  <div className="reception-card-top">
                    <div className="reception-card-icon">
                      <span aria-hidden="true">▣</span>
                    </div>

                    <span className="reception-card-label">
                      TODAY
                    </span>
                  </div>

                  <div className="reception-card-value">
                    {todayAppointments}
                  </div>

                  <p className="reception-card-description">
                    Appointments scheduled for today
                  </p>

                  <Link
                    to="/appointments"
                    className="reception-card-link"
                  >
                    View appointments <span aria-hidden="true">→</span>
                  </Link>
                </article>

                {/* New registrations */}
                <article className="reception-card registrations-card">
                  <div className="reception-card-top">
                    <div className="reception-card-icon">
                      <span aria-hidden="true">＋</span>
                    </div>

                    <span className="reception-card-label">
                      TODAY
                    </span>
                  </div>

                  <div className="reception-card-value">
                    {newRegistrations}
                  </div>

                  <p className="reception-card-description">
                    Patient registrations today
                  </p>

                  <Link
                    to="/add-patient"
                    className="reception-card-link"
                  >
                    Register patient <span aria-hidden="true">→</span>
                  </Link>
                </article>

                {/* Billing */}
                <article className="reception-card billing-card">
                  <div className="reception-card-top">
                    <div className="reception-card-icon">
                      <span aria-hidden="true">₹</span>
                    </div>

                    <span className="reception-card-label">
                      PAYMENTS
                    </span>
                  </div>

                  <div className="reception-card-value reception-card-value-text">
                    Billing
                  </div>

                  <p className="reception-card-description">
                    Create and manage patient bills
                  </p>

                  <Link
                    to="/billing"
                    className="reception-card-link"
                  >
                    Open billing <span aria-hidden="true">→</span>
                  </Link>
                </article>
              </div>
            </section>

            {/* Quick actions */}
            <section className="reception-section reception-quick-section">
              <div className="reception-section-heading">
                <div>
                  <span className="reception-section-kicker">
                    SHORTCUTS
                  </span>

                  <h2>Quick Actions</h2>

                  <p>
                    Access the most frequently used reception tasks.
                  </p>
                </div>
              </div>

              <div className="reception-quick-actions">
                <Link
                  to="/add-patient"
                  className="reception-action-card"
                >
                  <div className="reception-action-icon patient-action-icon">
                    <span aria-hidden="true">＋</span>
                  </div>

                  <div className="reception-action-text">
                    <h3>Register a Patient</h3>
                    <p>
                      Add a new patient to the hospital records.
                    </p>
                  </div>

                  <span className="reception-action-arrow">→</span>
                </Link>

                <Link
                  to="/add-appointment"
                  className="reception-action-card"
                >
                  <div className="reception-action-icon appointment-action-icon">
                    <span aria-hidden="true">▣</span>
                  </div>

                  <div className="reception-action-text">
                    <h3>Schedule Appointment</h3>
                    <p>Book an appointment with a doctor.</p>
                  </div>

                  <span className="reception-action-arrow">→</span>
                </Link>

                <Link
                  to="/billing"
                  className="reception-action-card"
                >
                  <div className="reception-action-icon billing-action-icon">
                    <span aria-hidden="true">₹</span>
                  </div>

                  <div className="reception-action-text">
                    <h3>Manage Billing</h3>
                    <p>
                      Create bills and check patient payments.
                    </p>
                  </div>

                  <span className="reception-action-arrow">→</span>
                </Link>
              </div>
            </section>

            {/* Welcome panel */}
            <section className="reception-info-panel">
              <div className="reception-info-icon">✚</div>

              <div className="reception-info-text">
                <h3>Welcome to Medicare Reception</h3>

                <p>
                  Keep patient records up to date and coordinate
                  appointments smoothly. Use the shortcuts above to
                  complete your daily tasks.
                </p>
              </div>

              <Link
                to="/patients"
                className="reception-info-link"
              >
                Patient Records <span aria-hidden="true">→</span>
              </Link>
            </section>
          </>
        )}

        <footer className="reception-footer">
          <span>
            © {new Date().getFullYear()} Medicare Hospital Management
            System
          </span>

          <span>Receptionist Portal</span>
        </footer>
      </main>
    </div>
  );
}

export default ReceptionDashboard;
