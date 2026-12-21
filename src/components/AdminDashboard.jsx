
import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminDashboard.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

function AdminDashboard() {
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "Admin";

  const [dashboardData, setDashboardData] = useState({
    total_patients: 0,
    total_doctors: 0,
    total_appointments: 0,
    total_medicines: 0,
  });

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data from Django API
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const token =
          localStorage.getItem("access") ||
          localStorage.getItem("access_token");

        const response = await axios.get(
          `${API_BASE_URL}/admin-dashboard/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = response.data;

        setDashboardData({
          total_patients: data.statistics?.total_patients ?? 0,
          total_doctors: data.statistics?.total_doctors ?? 0,
          total_appointments: data.statistics?.total_appointments ?? 0,
          total_medicines: data.statistics?.total_medicines ?? 0,
        });

        setAppointments(data.today_appointments || []);
      } catch (err) {
        console.error("Dashboard API Error:", err);

        setError(
          err.response?.data?.detail ||
            "Unable to load dashboard data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Logout
  const logout = () => {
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

  // Sidebar menu
    const menuItems = [
    { to: "/admin-dashboard", icon: "▦", label: "Dashboard", end: true },
    { to: "/create-user", icon: "♙", label: "Create User" },
    { to: "/staff-details", icon: "♧", label: "Staff Details" },
    { to: "/departments", icon: "▥", label: "Departments" },
    { to: "/doctors", icon: "⚕", label: "Doctors" },
    { to: "/admin-patients", icon: "♙", label: "Patients" },
    { to: "/admin-appointments", icon: "◷", label: "Appointments" },
    { to: "/admin-medicines", icon: "▣", label: "Medicines" },
    { to: "/admin-billing", icon: "▤", label: "Billing" },
    { to: "/password-vault", icon: "🔐", label: "Password Vault" },
  ];

  // Format appointment time
  const formatTime = (time) => {
    if (!time) return "--:--";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Patient initials
  const getInitials = (name) => {
    if (!name) return "PT";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase();
  };

  // Appointment status style
  const getStatusClass = (status) => {
    const normalizedStatus = (status || "").toLowerCase();

    if (normalizedStatus === "pending") return "pending";
    if (normalizedStatus === "completed") return "confirmed";
    if (normalizedStatus === "cancelled") return "pending";

    return "pending";
  };

  return (
    <div className="hospital-dashboard">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">

        {/* BRAND */}
        <div className="sidebar-brand">
          <div className="brand-medical-icon">✚</div>

          <div className="brand-text">
            <h2>Medicare</h2>
          </div>

          <div className="admin-panel-subtitle">
            ADMIN PANEL
          </div>
        </div>

        {/* MENU TITLE */}
        <div className="sidebar-section-title">
          MAIN MENU
        </div>

        {/* NAVIGATION */}
        <nav className="dashboard-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `menu-item${isActive ? " active" : ""}`
              }
            >
              <span className="menu-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="sidebar-bottom">

          {/* ADMIN PROFILE */}
          <div className="admin-profile">
            <div className="admin-avatar">
              {username.charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-info">
              <strong>{username}</strong>
              <span>Administrator</span>
            </div>

            <span
              className="admin-online-dot"
              title="Logged in"
            />
          </div>

          {/* SECURE PORTAL */}
          <div className="secure-badge">
            <div className="secure-icon">
              ✓
            </div>

            <div className="secure-text">
              <strong>Secure Portal</strong>
              <span>Healthcare protected</span>
            </div>
          </div>

          {/* LOGOUT */}
          <button
            type="button"
            className="sidebar-logout"
            onClick={logout}
          >
            <span className="logout-icon">↪</span>
            <span>Logout</span>
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">
          <div className="dashboard-welcome">

            <span className="dashboard-eyebrow">
              MEDICARE / ADMIN
            </span>

            <h1>
              Welcome back, {username} <span>👋</span>
            </h1>

            <p>
              Here's what's happening in your hospital today.
            </p>

          </div>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            style={{
              padding: "12px 16px",
              marginBottom: "20px",
              color: "#c74747",
              background: "#fff1f1",
              border: "1px solid #f1dddd",
              borderRadius: "10px",
              fontSize: "12px",
            }}
          >
            {error}
          </div>
        )}

        {/* STATISTICS */}
        <section className="stats-container">

          {/* TOTAL PATIENTS */}
          <div className="medical-stat-card patients-stat">
            <div className="stat-icon-box">
              ♙
            </div>

            <div className="stat-content">
              <span>Total Patients</span>

              <strong>
                {loading
                  ? "..."
                  : dashboardData.total_patients.toLocaleString("en-IN")}
              </strong>

              <small className="positive-text">
                Registered patients
              </small>
            </div>
          </div>

          {/* TOTAL DOCTORS */}
          <div className="medical-stat-card doctors-stat">
            <div className="stat-icon-box doctor-icon">
              ⚕
            </div>

            <div className="stat-content">
              <span>Total Doctors</span>

              <strong>
                {loading
                  ? "..."
                  : dashboardData.total_doctors.toLocaleString("en-IN")}
              </strong>

              <small className="positive-text">
                Registered doctors
              </small>
            </div>
          </div>

          {/* TOTAL APPOINTMENTS */}
          <div className="medical-stat-card appointments-stat">
            <div className="stat-icon-box appointment-icon">
              ◷
            </div>

            <div className="stat-content">
              <span>Appointments</span>

              <strong>
                {loading
                  ? "..."
                  : dashboardData.total_appointments.toLocaleString("en-IN")}
              </strong>

              <small className="pending-text">
                {loading
                  ? "Loading..."
                  : `${appointments.length} today`}
              </small>
            </div>
          </div>

          {/* TOTAL MEDICINES */}
          <div className="medical-stat-card medicines-stat">
            <div className="stat-icon-box medicine-icon">
              ▣
            </div>

            <div className="stat-content">
              <span>Medicines</span>

              <strong>
                {loading
                  ? "..."
                  : dashboardData.total_medicines.toLocaleString("en-IN")}
              </strong>

              <small className="positive-text">
                Available medicine records
              </small>
            </div>
          </div>

        </section>

        {/* TODAY'S APPOINTMENTS */}
        <section className="dashboard-bottom single-column">

          <div className="dashboard-card appointment-card">

            {/* APPOINTMENT HEADER */}
            <div className="card-header">
              <div>
                <h2>Today's Appointments</h2>
                <p>Upcoming patient consultations</p>
              </div>

              <NavLink
                to="/admin-appointments"
                className="view-all"
              >
                View All <span>→</span>
              </NavLink>
            </div>

            {/* APPOINTMENT LIST */}
            <div className="appointment-table">

              {loading ? (
                <div
                  style={{
                    padding: "30px 10px",
                    textAlign: "center",
                    color: "#879a9b",
                    fontSize: "12px",
                  }}
                >
                  Loading appointments...
                </div>
              ) : appointments.length === 0 ? (
                <div
                  style={{
                    padding: "30px 10px",
                    textAlign: "center",
                    color: "#879a9b",
                    fontSize: "12px",
                  }}
                >
                  No appointments scheduled for today.
                </div>
              ) : (
                appointments.map((appointment) => (
                  <div
                    className="appointment-row"
                    key={appointment.id}
                  >

                    {/* TIME */}
                    <div className="appointment-time">
                      <strong>
                        {formatTime(appointment.appointment_time)}
                      </strong>

                      <span>Today</span>
                    </div>

                    {/* PATIENT AVATAR */}
                    <div className="patient-avatar small">
                      {getInitials(appointment.patient_name)}
                    </div>

                    {/* PATIENT DETAILS */}
                    <div className="appointment-patient">
                      <strong>
                        {appointment.patient_name || "Unknown Patient"}
                      </strong>

                      <span>
                        {appointment.department_name ||
                          "Department not specified"}
                      </span>
                    </div>

                    {/* STATUS */}
                    <span
                      className={`appointment-status ${getStatusClass(
                        appointment.status
                      )}`}
                    >
                      {appointment.status
                        ? appointment.status.charAt(0).toUpperCase() +
                          appointment.status.slice(1)
                        : "Unknown"}
                    </span>

                  </div>
                ))
              )}

            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">

          <strong>
            <span className="footer-medical-icon">
              ✚
            </span>
            Medicare
          </strong>

          <span>
            © 2026 · Secure Hospital Management System
          </span>

        </footer>

      </main>
    </div>
  );
}

export default AdminDashboard;
