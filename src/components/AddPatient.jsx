import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./AddPatient.css";

function AddPatient() {
    const navigate = useNavigate();

    const [patient, setPatient] = useState({
        name: "",
        age: "",
        gender: "",
        phone: "",
        address: "",
        blood_group: "",
        history: "",
    });

    const [loading, setLoading] = useState(false);

    // =========================================
    // ROLE-BASED DASHBOARD NAVIGATION
    // =========================================

    const role = (
        localStorage.getItem("role") || ""
    ).trim().toLowerCase();

    const dashboardRoutes = {
        admin: "/admin-dashboard",
        receptionist: "/reception-dashboard",
        doctor: "/doctor-dashboard",
        pharmacist: "/pharmacy-dashboard",
    };

    const dashboardPath = dashboardRoutes[role] || "/";

    // =========================================
    // HANDLE INPUT CHANGES
    // =========================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setPatient((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // =========================================
    // SAVE PATIENT
    // =========================================

    const handleSave = async (e) => {
        e.preventDefault();

        if (
            !patient.name.trim() ||
            !patient.age ||
            !patient.gender ||
            !patient.phone.trim() ||
            !patient.address.trim() ||
            !patient.blood_group
        ) {
            alert("Please fill all required fields");
            return;
        }

        if (
            !Number.isFinite(Number(patient.age)) ||
            Number(patient.age) < 1 ||
            !Number.isInteger(Number(patient.age))
        ) {
            alert("Please enter a valid age");
            return;
        }

        const token =
            localStorage.getItem("access") ||
            localStorage.getItem("access_token");

        if (!token) {
            alert("Please login again");
            navigate("/");
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/patient/",
                {
                    name: patient.name.trim(),
                    age: patient.age,
                    gender: patient.gender,
                    phone: patient.phone.trim(),
                    address: patient.address.trim(),
                    blood_group: patient.blood_group,
                    history: patient.history.trim(),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log("Patient Added:", response.data);

            alert("Patient Added Successfully");

            setPatient({
                name: "",
                age: "",
                gender: "",
                phone: "",
                address: "",
                blood_group: "",
                history: "",
            });

            navigate("/patients");
        } catch (error) {
            console.error(
                "Patient Add Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("role");
                localStorage.removeItem("username");

                alert("Session expired. Please login again");
                navigate("/");
            } else if (error.response?.status === 403) {
                alert(
                    "Only Admin or Receptionist can add a patient."
                );
            } else {
                const errorData = error.response?.data;

                alert(
                    "Failed to add patient: " +
                    (
                        errorData
                            ? JSON.stringify(errorData)
                            : error.message
                    )
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // =========================================
    // PAGE
    // =========================================

    return (
        <div className="add-patient-page">
            <main className="add-patient-main">

                {/* TOP NAVIGATION BUTTONS */}

                <div className="add-patient-navigation">
                    <Link
                        to={dashboardPath}
                        className="add-patient-dashboard-button"
                    >
                        <span>←</span>
                        Back to Dashboard
                    </Link>

                    <Link
                        to="/patients"
                        className="add-patient-list-button"
                    >
                        Back to Patient List
                        <span>→</span>
                    </Link>
                </div>

                {/* PAGE HEADER */}

                <div className="add-patient-page-header">
                    <div>
                        <span className="add-patient-eyebrow">
                            HOSPITAL ERP / PATIENT MANAGEMENT
                        </span>

                        <h1>Add Patient</h1>

                        <p>
                            Register a new patient and enter their
                            personal and medical information.
                        </p>
                    </div>

                    <div className="add-patient-status-badge">
                        <span />
                        New Registration
                    </div>
                </div>

                {/* FORM CARD */}

                <div className="add-patient-box">

                    {/* CARD HEADING */}

                    <div className="add-patient-card-heading">
                        <div className="add-patient-card-icon">
                            +
                        </div>

                        <div>
                            <h2>Patient Information</h2>

                            <p>
                                Enter the details below to register
                                a new patient.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSave}>

                        {/* PERSONAL INFORMATION */}

                        <section className="add-patient-section">
                            <div className="add-patient-section-heading">
                                <span>01</span>
                                <h3>Personal Information</h3>
                            </div>

                            <div className="add-patient-form-grid">

                                <div className="add-patient-field">
                                    <label htmlFor="add-patient-name">
                                        Patient Name <span>*</span>
                                    </label>

                                    <input
                                        id="add-patient-name"
                                        type="text"
                                        name="name"
                                        value={patient.name}
                                        placeholder="Enter patient name"
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="add-patient-field">
                                    <label htmlFor="add-patient-age">
                                        Age <span>*</span>
                                    </label>

                                    <input
                                        id="add-patient-age"
                                        type="number"
                                        name="age"
                                        value={patient.age}
                                        placeholder="Enter age"
                                        min="1"
                                        step="1"
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="add-patient-field">
                                    <label htmlFor="add-patient-gender">
                                        Gender <span>*</span>
                                    </label>

                                    <select
                                        id="add-patient-gender"
                                        name="gender"
                                        value={patient.gender}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Select Gender
                                        </option>

                                        <option value="male">
                                            Male
                                        </option>

                                        <option value="female">
                                            Female
                                        </option>
                                    </select>
                                </div>

                                <div className="add-patient-field">
                                    <label htmlFor="add-patient-phone">
                                        Phone Number <span>*</span>
                                    </label>

                                    <input
                                        id="add-patient-phone"
                                        type="tel"
                                        name="phone"
                                        value={patient.phone}
                                        placeholder="Enter phone number"
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="add-patient-field add-patient-full">
                                    <label htmlFor="add-patient-address">
                                        Address <span>*</span>
                                    </label>

                                    <textarea
                                        id="add-patient-address"
                                        name="address"
                                        value={patient.address}
                                        placeholder="Enter patient address"
                                        rows="3"
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                            </div>
                        </section>

                        {/* MEDICAL INFORMATION */}

                        <section className="add-patient-section">
                            <div className="add-patient-section-heading">
                                <span>02</span>
                                <h3>Medical Information</h3>
                            </div>

                            <div className="add-patient-form-grid">

                                <div className="add-patient-field">
                                    <label htmlFor="add-patient-blood-group">
                                        Blood Group <span>*</span>
                                    </label>

                                    <select
                                        id="add-patient-blood-group"
                                        name="blood_group"
                                        value={patient.blood_group}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Select Blood Group
                                        </option>

                                        <option value="A+">A+</option>
                                        <option value="A-">A-</option>
                                        <option value="B+">B+</option>
                                        <option value="B-">B-</option>
                                        <option value="AB+">AB+</option>
                                        <option value="AB-">AB-</option>
                                        <option value="O+">O+</option>
                                        <option value="O-">O-</option>
                                    </select>
                                </div>

                                <div className="add-patient-field add-patient-full">
                                    <label htmlFor="add-patient-history">
                                        Medical History
                                    </label>

                                    <textarea
                                        id="add-patient-history"
                                        name="history"
                                        value={patient.history}
                                        placeholder="Enter medical history (optional)"
                                        rows="4"
                                        onChange={handleChange}
                                    />
                                </div>

                            </div>
                        </section>

                        {/* FORM ACTIONS */}

                        <div className="add-patient-buttons">
                            <p className="add-patient-required-note">
                                <span>*</span> Required fields
                            </p>

                            <div className="add-patient-action-group">
                                <button
                                    type="button"
                                    className="add-patient-cancel-button"
                                    onClick={() => navigate(-1)}
                                    disabled={loading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="add-patient-save-button"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="add-patient-spinner" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <span>✓</span>
                                            Save Patient
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                    </form>
                </div>

                {/* FOOTER */}

                <footer className="add-patient-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Patient Management</span>
                </footer>

            </main>
        </div>
    );
}

export default AddPatient;