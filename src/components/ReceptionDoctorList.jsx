import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./ReceptionDoctorList.css";

const API_URL = "http://127.0.0.1:8000";

function ReceptionDoctorList() {
    const [doctors, setDoctors] = useState([]);
    const [departmentSearch, setDepartmentSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const getDoctorImageUrl = (image) => {
        if (!image) return "";

        if (
            image.startsWith("http://") ||
            image.startsWith("https://")
        ) {
            return image;
        }

        return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
    };

    const getDoctors = async () => {
        setLoading(true);
        setError("");

        try {
            const token =
                localStorage.getItem("access") ||
                localStorage.getItem("access_token");

            if (!token) {
                setError("Please login first.");
                return;
            }

            const response = await axios.get(
                `${API_URL}/api/doctor-list/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setDoctors(
                Array.isArray(response.data) ? response.data : []
            );
        } catch (err) {
            console.error("Doctor List Error:", err.response?.data);

            setError(
                err.response?.data?.detail ||
                "Unable to load doctors. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getDoctors();
    }, []);

    const filteredDoctors = doctors.filter((doctor) => {
        const searchValue = departmentSearch.trim().toLowerCase();

        if (!searchValue) return true;

        return String(doctor.department_name || "")
            .toLowerCase()
            .includes(searchValue);
    });

    const departmentCount = new Set(
        doctors
            .map((doctor) =>
                String(doctor.department_name || "").trim()
            )
            .filter(Boolean)
    ).size;

    return (
        <div className="doctor-page">
            <main className="doctor-main">

                {/* BACK TO RECEPTION DASHBOARD */}
                <div className="doctor-back-row">
                    <Link
                        to="/reception-dashboard"
                        className="doctor-back-button"
                    >
                        <span aria-hidden="true">←</span>
                        Back to Dashboard
                    </Link>
                </div>

                {/* TOP BAR */}
                <header className="doctor-topbar">
                    <div className="doctor-topbar-title">
                        <span>MEDICARE MANAGEMENT SYSTEM</span>
                        <h1>Doctors Directory</h1>
                    </div>

                    <div className="doctor-topbar-right">
                        <span className="doctor-admin-indicator" />
                        <span className="doctor-admin-label">
                            Receptionist Portal
                        </span>
                    </div>
                </header>

                {/* PAGE INTRO */}
                <section className="doctor-page-intro">
                    <div>
                        <p className="doctor-breadcrumb">
                            Dashboard <span>/</span> Doctors
                        </p>

                        <h2>Available Doctors</h2>

                        <p className="doctor-intro-description">
                            View doctor profiles and professional details
                            registered in your hospital.
                        </p>
                    </div>
                </section>

                {/* SUMMARY CARDS */}
                <section className="doctor-statistics">
                    <article className="doctor-stat-card">
                        <div className="doctor-stat-label">
                            Total Doctors
                        </div>

                        <div className="doctor-stat-value">
                            {doctors.length}
                        </div>

                        <p>Doctors registered in the system</p>
                    </article>

                    <article className="doctor-stat-card">
                        <div className="doctor-stat-label">
                            Departments
                        </div>

                        <div className="doctor-stat-value">
                            {departmentCount}
                        </div>

                        <p>Departments represented</p>
                    </article>

                    <article className="doctor-stat-card">
                        <div className="doctor-stat-label">
                            Matching Results
                        </div>

                        <div className="doctor-stat-value">
                            {filteredDoctors.length}
                        </div>

                        <p>Doctors matching your search</p>
                    </article>
                </section>

                {/* DOCTOR DIRECTORY */}
                <section className="doctor-directory">
                    <div className="doctor-directory-header">
                        <div>
                            <h3>All Doctors</h3>
                            <p>
                                Doctor profiles and professional details
                            </p>
                        </div>

                        <span className="doctor-directory-count">
                            {filteredDoctors.length} records
                        </span>
                    </div>

                    {/* SEARCH */}
                    <div className="doctor-toolbar">
                        <div className="doctor-search-field">
                            <label htmlFor="department-search">
                                Search by department
                            </label>

                            <div className="doctor-search-input-wrap">
                                <input
                                    id="department-search"
                                    type="text"
                                    placeholder="Enter department name"
                                    value={departmentSearch}
                                    onChange={(event) =>
                                        setDepartmentSearch(
                                            event.target.value
                                        )
                                    }
                                />

                                {departmentSearch && (
                                    <button
                                        type="button"
                                        className="doctor-clear-search"
                                        onClick={() =>
                                            setDepartmentSearch("")
                                        }
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>

                        <p className="doctor-toolbar-hint">
                            Filter doctors using department name.
                        </p>
                    </div>

                    {/* LOADING / ERROR / EMPTY / TABLE */}
                    {loading ? (
                        <div className="doctor-state">
                            <div className="doctor-spinner" />
                            <h3>Loading doctors</h3>
                            <p>Please wait.</p>
                        </div>
                    ) : error ? (
                        <div className="doctor-state">
                            <span className="doctor-state-tag">
                                REQUEST ERROR
                            </span>

                            <h3>Unable to load doctors</h3>
                            <p>{error}</p>

                            <button
                                type="button"
                                className="doctor-retry-button"
                                onClick={getDoctors}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : filteredDoctors.length === 0 ? (
                        <div className="doctor-state">
                            <span className="doctor-state-tag">
                                NO RECORDS
                            </span>

                            <h3>No doctors found</h3>

                            <p>
                                {departmentSearch.trim()
                                    ? `No doctors found in "${departmentSearch}" department.`
                                    : "There are no registered doctors yet."}
                            </p>

                            {departmentSearch.trim() && (
                                <button
                                    type="button"
                                    className="doctor-retry-button"
                                    onClick={() =>
                                        setDepartmentSearch("")
                                    }
                                >
                                    Show All Doctors
                                </button>
                            )}
                        </div>
                    ) : (
                        /* DOCTOR TABLE - NO VIEW / EDIT / DELETE */
                        <div className="doctor-table-scroll">
                            <table className="doctor-table">
                                <thead>
                                    <tr>
                                        <th className="doctor-col-profile">
                                            Doctor
                                        </th>
                                        <th>Specialisation</th>
                                        <th>Department</th>
                                        <th>Qualification</th>
                                        <th>Experience</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredDoctors.map(
                                        (doctor, index) => {
                                            const imageUrl =
                                                getDoctorImageUrl(
                                                    doctor.doctor_image
                                                );

                                            return (
                                                <tr
                                                    key={doctor.id}
                                                    className="doctor-table-row"
                                                    style={{
                                                        "--row-index": index,
                                                    }}
                                                >
                                                    <td className="doctor-profile-cell">
                                                        <div className="doctor-table-profile">
                                                            {imageUrl ? (
                                                                <img
                                                                    src={imageUrl}
                                                                    alt={
                                                                        doctor.doctor_name ||
                                                                        "Doctor"
                                                                    }
                                                                    className="doctor-table-avatar"
                                                                    loading="lazy"
                                                                    onError={(event) => {
                                                                        event.currentTarget.style.display =
                                                                            "none";

                                                                        event.currentTarget.nextElementSibling?.classList.remove(
                                                                            "doctor-avatar-fallback-hidden"
                                                                        );
                                                                    }}
                                                                />
                                                            ) : null}

                                                            <div
                                                                className={`doctor-avatar-fallback ${
                                                                    imageUrl
                                                                        ? "doctor-avatar-fallback-hidden"
                                                                        : ""
                                                                }`}
                                                            >
                                                                {String(
                                                                    doctor.doctor_name || "D"
                                                                )
                                                                    .trim()
                                                                    .charAt(0)
                                                                    .toUpperCase()}
                                                            </div>

                                                            <div className="doctor-table-name">
                                                                <strong>
                                                                    {doctor.doctor_name ||
                                                                        "Unnamed Doctor"}
                                                                </strong>

                                                                <span>
                                                                    ID: {doctor.id}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <span className="doctor-specialisation-text">
                                                            {doctor.specialisation ||
                                                                "Not specified"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className="doctor-department-pill">
                                                            {doctor.department_name ||
                                                                "Not assigned"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className="doctor-table-secondary">
                                                            {doctor.qualification ||
                                                                "Not specified"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className="doctor-experience">
                                                            {doctor.experience ?? "—"}

                                                            {doctor.experience !== null &&
                                                            doctor.experience !== undefined
                                                                ? Number(doctor.experience) === 1
                                                                    ? " year"
                                                                    : " years"
                                                                : ""}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        }
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading &&
                        !error &&
                        filteredDoctors.length > 0 && (
                            <div className="doctor-table-footer">
                                <span>
                                    Showing {filteredDoctors.length} of{" "}
                                    {doctors.length} doctor records
                                </span>

                                {departmentSearch.trim() && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDepartmentSearch("")
                                        }
                                    >
                                        Clear filter
                                    </button>
                                )}
                            </div>
                        )}
                </section>

                {/* FOOTER */}
                <footer className="doctor-page-footer">
                    <div>
                        <strong>Hospital ERP</strong>
                        <span className="doctor-footer-separator" />
                        <span>Management System</span>
                    </div>

                    <span>Doctor Directory</span>
                </footer>
            </main>
        </div>
    );
}

export default ReceptionDoctorList;