
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./DepartmentList.css";

const API_URL = "http://127.0.0.1:8000/api";
const MEDIA_URL = "http://127.0.0.1:8000";

const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
        return image;
    }

    return `${MEDIA_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

function DepartmentList() {
    const navigate = useNavigate();

    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // FETCH DEPARTMENTS
    const getDepartments = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("access");

            if (!token) {
                navigate("/");
                return;
            }

            const response = await axios.get(
                `${API_URL}/department-list/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setDepartments(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (err) {
            console.error("Department fetch error:", err);

            setError(
                err.response?.data?.detail ||
                "Unable to load departments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    // USE EFFECT
    useEffect(() => {
        getDepartments();
    }, [getDepartments]);

    // DELETE DEPARTMENT
    const handleDelete = async (id, name) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${name}"?`
        );

        if (!confirmed) return;

        try {
            const token = localStorage.getItem("access");

            await axios.delete(
                `${API_URL}/department/delete/${id}/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setDepartments((previous) =>
                previous.filter((dept) => dept.id !== id)
            );

            window.alert("Department deleted successfully.");
        } catch (err) {
            console.error("Department delete error:", err);

            window.alert(
                err.response?.data?.detail ||
                "Unable to delete department. Please try again."
            );
        }
    };

    // TOTAL DOCTORS
    const totalDoctors = departments.reduce(
        (total, dept) =>
            total + (Number(dept.total_doctors) || 0),
        0
    );

    return (
        <div className="department-page">

            <main className="department-content">

                {/* NAVIGATION */}
                <div className="department-navigation">

                    <button
                        type="button"
                        className="back-dashboard-btn"
                        onClick={() => navigate("/admin-dashboard")}
                    >
                        Back to Dashboard
                    </button>

                    <div className="breadcrumb">
                        <Link to="/admin-dashboard">
                            Dashboard
                        </Link>

                        <span className="breadcrumb-separator">/</span>

                        <span className="breadcrumb-current">
                            Departments
                        </span>
                    </div>

                </div>

                {/* PAGE HEADER */}
                <section className="department-header">

                    <div className="heading-left">

                        <div className="page-eyebrow">
                            <span className="eyebrow-line"></span>
                            HOSPITAL MANAGEMENT
                        </div>

                        <h1>
                            Department <span>Management</span>
                        </h1>

                        <p>
                            View and manage all hospital departments
                            from one place.
                        </p>

                    </div>

                    <Link
                        to="/add-department"
                        className="add-department-btn"
                    >
                        Add Department
                    </Link>

                </section>

                {/* SUMMARY CARDS */}
                <section className="department-stats">

                    <div className="stat-card stat-green">
                        <div className="stat-info">
                            <span className="stat-label">
                                Total Departments
                            </span>

                            <h3>{departments.length}</h3>

                            <p>Registered departments</p>
                        </div>
                    </div>

                    <div className="stat-card stat-blue">
                        <div className="stat-info">
                            <span className="stat-label">
                                Total Doctors
                            </span>

                            <h3>{totalDoctors}</h3>

                            <p>Doctors across departments</p>
                        </div>
                    </div>

                    <div className="stat-card stat-purple">
                        <div className="stat-info">
                            <span className="stat-label">
                                Directory Status
                            </span>

                            <h3 className="status-heading">
                                {loading
                                    ? "Loading"
                                    : error
                                    ? "Error"
                                    : "Active"}
                            </h3>

                            <p>Department directory</p>
                        </div>
                    </div>

                </section>

                {/* DEPARTMENT LIST */}
                <section className="department-list-section">

                    <div className="list-heading">

                        <div className="list-heading-left">
                            <h2>Our Departments</h2>

                            <p>
                                Explore and manage hospital departments.
                            </p>
                        </div>

                        <div className="department-total">
                            <span className="total-indicator"></span>

                            {departments.length}{" "}
                            {departments.length === 1
                                ? "Department"
                                : "Departments"}
                        </div>

                    </div>

                    {/* LOADING */}
                    {loading ? (

                        <div className="department-message">

                            <div className="loading-spinner"></div>

                            <h3>Loading Departments</h3>

                            <p>
                                Please wait while we fetch department
                                information.
                            </p>

                        </div>

                    ) : error ? (

                        /* ERROR */
                        <div className="department-message">

                            <div className="message-label error-label">
                                ERROR
                            </div>

                            <h3>Unable to Load Departments</h3>

                            <p>{error}</p>

                            <button
                                type="button"
                                className="retry-btn"
                                onClick={getDepartments}
                            >
                                Try Again
                            </button>

                        </div>

                    ) : departments.length === 0 ? (

                        /* EMPTY */
                        <div className="department-message">

                            <div className="message-label">
                                NO DEPARTMENTS
                            </div>

                            <h3>No Departments Yet</h3>

                            <p>
                                Add your first department to get started.
                            </p>

                            <Link
                                to="/add-department"
                                className="empty-add-btn"
                            >
                                Add First Department
                            </Link>

                        </div>

                    ) : (

                        /* DEPARTMENT CARDS */
                        <div className="department-grid">

                            {departments.map((dept, index) => {

                                const imageUrl = getImageUrl(
                                    dept.department_image
                                );

                                return (

                                    <article
                                        className={`department-card department-tone-${index % 6}`}
                                        key={dept.id}
                                        style={{
                                            "--card-index": index,
                                        }}
                                    >

                                        {/* IMAGE */}
                                        <div className="department-card-top">

                                            {imageUrl && (
                                                <img
                                                    src={imageUrl}
                                                    alt={`${dept.name} department`}
                                                    className="department-image"
                                                    loading="lazy"
                                                    onError={(event) => {
                                                        event.currentTarget.style.display = "none";

                                                        event.currentTarget.nextElementSibling?.classList.remove(
                                                            "department-image-fallback-hidden"
                                                        );
                                                    }}
                                                />
                                            )}

                                            <div
                                                className={`department-image-fallback ${
                                                    imageUrl
                                                        ? "department-image-fallback-hidden"
                                                        : ""
                                                }`}
                                            >
                                                <span>DEPARTMENT</span>
                                            </div>

                                            <span className="department-number">
                                                {String(index + 1).padStart(2, "0")}
                                            </span>

                                        </div>

                                        {/* DETAILS */}
                                        <div className="department-details">

                                            <div className="department-name-row">

                                                <h3>{dept.name}</h3>

                                                <span className="department-status-badge">
                                                    <span></span>
                                                    Active
                                                </span>

                                            </div>

                                            <p className="department-description">
                                                {dept.description ||
                                                    "Department information and medical services."}
                                            </p>

                                            <div className="department-meta">

                                                <span className="doctor-count-label">
                                                    Total Doctors
                                                </span>

                                                <span className="doctor-count-number">
                                                    {dept.total_doctors ?? 0}
                                                </span>

                                            </div>

                                            {/* ACTION BUTTONS */}
                                            <div className="department-actions">

                                                <Link
                                                    to={`/edit-department/${dept.id}`}
                                                    className="edit-btn"
                                                >
                                                    Edit
                                                </Link>

                                                <button
                                                    type="button"
                                                    className="delete-btn"
                                                    onClick={() =>
                                                        handleDelete(
                                                            dept.id,
                                                            dept.name
                                                        )
                                                    }
                                                    title="Delete Department"
                                                    aria-label={`Delete ${dept.name}`}
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        width="19"
                                                        height="19"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    >
                                                        <path d="M3 6h18" />
                                                        <path d="M8 6V4h8v2" />
                                                        <path d="M19 6l-1 14H6L5 6" />
                                                        <path d="M10 11v5" />
                                                        <path d="M14 11v5" />
                                                    </svg>
                                                </button>

                                            </div>

                                        </div>

                                    </article>

                                );
                            })}

                        </div>

                    )}

                </section>

                {/* FOOTER */}
                <footer className="department-footer">

                    <div className="footer-brand">

                        <span className="footer-brand-name">
                            Medicade
                        </span>

                        <span className="footer-divider"></span>

                        <span>Hospital ERP</span>

                    </div>

                    <span className="footer-note">
                        Department Management
                    </span>

                </footer>

            </main>

        </div>
    );
}

export default DepartmentList;
