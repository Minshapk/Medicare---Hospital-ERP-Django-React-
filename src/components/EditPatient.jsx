import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams, useNavigate } from "react-router-dom";
import "./EditPatient.css";

const API_URL = "http://127.0.0.1:8000";

const initialPatient = {
    name: "",
    age: "",
    gender: "",
    phone: "",
    address: "",
    blood_group: "",
    history: "",
};

function EditPatient() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [patient, setPatient] = useState(initialPatient);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loadError, setLoadError] = useState("");

    // =========================================
    // ROLE-BASED DASHBOARD NAVIGATION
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
    };

    const dashboardPath = dashboardRoutes[role] || "/";

    // =========================================
    // NAVIGATION BUTTONS
    // =========================================

    const NavigationButtons = () => (
        <div className="edit-patient-navigation">
            <Link
                to={dashboardPath}
                className="edit-patient-dashboard-button"
            >
                <span>←</span>
                Back to Dashboard
            </Link>

            <Link
                to="/patients"
                className="edit-patient-list-button"
            >
                Back to Patient List
                <span>→</span>
            </Link>
        </div>
    );

    // =========================================
    // GET PATIENT DETAILS
    // =========================================

    useEffect(() => {
        let isMounted = true;

        const loadPatient = async () => {
            setLoading(true);
            setLoadError("");

            const token =
                localStorage.getItem("access") ||
                localStorage.getItem("access_token");

            if (!token) {
                if (isMounted) {
                    setLoading(false);
                }

                navigate("/");
                return;
            }

            if (!id) {
                if (isMounted) {
                    setLoadError("Patient ID is missing.");
                    setLoading(false);
                }

                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/api/patient/${id}/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                console.log(
                    "Patient Details:",
                    response.data
                );

                const data = response.data;

                if (isMounted) {
                    setPatient({
                        name: data.name ?? "",
                        age: data.age ?? "",
                        gender: data.gender ?? "",
                        phone: data.phone ?? "",
                        address: data.address ?? "",
                        blood_group: data.blood_group ?? "",
                        history: data.history ?? "",
                    });
                }
            } catch (error) {
                console.error(
                    "Patient Detail Error:",
                    error.response?.data || error
                );

                if (!isMounted) return;

                if (error.response?.status === 401) {
                    localStorage.removeItem("access");
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh");
                    localStorage.removeItem("refresh_token");
                    localStorage.removeItem("role");
                    localStorage.removeItem("username");

                    navigate("/");
                    return;
                }

                setLoadError(
                    error.response?.data?.detail ||
                    error.response?.data?.error ||
                    `Failed to load patient details. Status: ${
                        error.response?.status || "Unknown"
                    }`
                );
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadPatient();

        return () => {
            isMounted = false;
        };
    }, [id, navigate]);

    // =========================================
    // HANDLE INPUT CHANGES
    // =========================================

    const handleChange = (event) => {
        const { name, value } = event.target;

        setPatient((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // =========================================
    // UPDATE PATIENT
    // =========================================

    const handleUpdate = async (event) => {
        event.preventDefault();

        if (
            patient.name.trim() === "" ||
            patient.age === "" ||
            patient.gender === "" ||
            patient.phone.trim() === "" ||
            patient.address.trim() === "" ||
            patient.blood_group === ""
        ) {
            window.alert(
                "Please fill all required fields."
            );
            return;
        }

        if (
            !Number.isFinite(Number(patient.age)) ||
            Number(patient.age) < 0 ||
            !Number.isInteger(Number(patient.age))
        ) {
            window.alert(
                "Please enter a valid patient age."
            );
            return;
        }

        const token =
            localStorage.getItem("access") ||
            localStorage.getItem("access_token");

        if (!token) {
            window.alert(
                "Session expired. Please login again."
            );

            navigate("/");
            return;
        }

        setSaving(true);

        try {
            const response = await axios.put(
                `${API_URL}/api/patient/update/${id}/`,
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

            console.log(
                "Patient Updated:",
                response.data
            );

            window.alert(
                "Patient Updated Successfully"
            );

            navigate("/patients");
        } catch (error) {
            console.error(
                "Update Patient Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("role");
                localStorage.removeItem("username");

                window.alert(
                    "Session expired. Please login again."
                );

                navigate("/");
            } else if (error.response?.status === 403) {
                window.alert(
                    "You don't have permission to update this patient."
                );
            } else {
                const backendError = error.response?.data;

                window.alert(
                    backendError?.detail ||
                    backendError?.error ||
                    (
                        backendError
                            ? JSON.stringify(backendError)
                            : `Failed to update patient. Status: ${
                                  error.response?.status || "Unknown"
                              }`
                    )
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // =========================================
    // LOADING STATE
    // =========================================

    if (loading) {
        return (
            <div className="edit-patient-page">
                <main className="edit-patient-main">
                    <NavigationButtons />

                    <div className="edit-patient-state-card">
                        <div className="edit-patient-spinner" />

                        <h2>Loading Patient</h2>

                        <p>
                            Please wait while the patient details load.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    // =========================================
    // ERROR STATE
    // =========================================

    if (loadError) {
        return (
            <div className="edit-patient-page">
                <main className="edit-patient-main">
                    <NavigationButtons />

                    <div className="edit-patient-state-card">
                        <div className="edit-patient-error-icon">
                            !
                        </div>

                        <h2>Unable to Load Patient</h2>

                        <p>{loadError}</p>

                        <button
                            type="button"
                            className="edit-patient-cancel-btn"
                            onClick={() => navigate("/patients")}
                        >
                            Back to Patients
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // =========================================
    // MAIN PAGE
    // =========================================

    return (
        <div className="edit-patient-page">
            <main className="edit-patient-main">

                {/* NAVIGATION BUTTONS */}

                <NavigationButtons />

                {/* PAGE HEADER */}

                <div className="edit-patient-page-header">
                    <div>
                        <span className="edit-patient-eyebrow">
                            HOSPITAL ERP / PATIENT MANAGEMENT
                        </span>

                        <h1>Edit Patient</h1>

                        <p>
                            Update the patient's personal and medical
                            information.
                        </p>
                    </div>

                    <div className="edit-patient-record-badge">
                        <span />
                        Patient ID: {id}
                    </div>
                </div>

                {/* EDIT FORM */}

                <form
                    className="edit-patient-box"
                    onSubmit={handleUpdate}
                >

                    {/* FORM HEADING */}

                    <div className="edit-patient-card-heading">
                        <div className="edit-patient-card-icon">
                            ✎
                        </div>

                        <div>
                            <h2>Patient Information</h2>

                            <p>
                                Update the details below and save your
                                changes.
                            </p>
                        </div>
                    </div>

                    {/* PERSONAL INFORMATION */}

                    <section className="edit-patient-section">
                        <div className="edit-patient-section-heading">
                            <span>01</span>
                            <h3>Personal Information</h3>
                        </div>

                        <div className="edit-patient-form">

                            <div className="edit-patient-field">
                                <label htmlFor="patient-name">
                                    Patient Name <span>*</span>
                                </label>

                                <input
                                    id="patient-name"
                                    type="text"
                                    name="name"
                                    value={patient.name}
                                    onChange={handleChange}
                                    placeholder="Enter patient name"
                                    required
                                />
                            </div>

                            <div className="edit-patient-field">
                                <label htmlFor="patient-age">
                                    Age <span>*</span>
                                </label>

                                <input
                                    id="patient-age"
                                    type="number"
                                    name="age"
                                    min="0"
                                    step="1"
                                    value={patient.age}
                                    onChange={handleChange}
                                    placeholder="Enter age"
                                    required
                                />
                            </div>

                            <div className="edit-patient-field">
                                <label htmlFor="patient-gender">
                                    Gender <span>*</span>
                                </label>

                                <select
                                    id="patient-gender"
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

                            <div className="edit-patient-field">
                                <label htmlFor="patient-phone">
                                    Phone Number <span>*</span>
                                </label>

                                <input
                                    id="patient-phone"
                                    type="tel"
                                    name="phone"
                                    value={patient.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    required
                                />
                            </div>

                            <div className="edit-patient-field edit-patient-full">
                                <label htmlFor="patient-address">
                                    Address <span>*</span>
                                </label>

                                <textarea
                                    id="patient-address"
                                    name="address"
                                    value={patient.address}
                                    onChange={handleChange}
                                    placeholder="Enter patient address"
                                    rows="3"
                                    required
                                />
                            </div>

                        </div>
                    </section>

                    {/* MEDICAL INFORMATION */}

                    <section className="edit-patient-section">
                        <div className="edit-patient-section-heading">
                            <span>02</span>
                            <h3>Medical Information</h3>
                        </div>

                        <div className="edit-patient-form">

                            <div className="edit-patient-field">
                                <label htmlFor="patient-blood-group">
                                    Blood Group <span>*</span>
                                </label>

                                <select
                                    id="patient-blood-group"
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

                            <div className="edit-patient-field edit-patient-full">
                                <label htmlFor="patient-history">
                                    Medical History
                                </label>

                                <textarea
                                    id="patient-history"
                                    name="history"
                                    value={patient.history}
                                    onChange={handleChange}
                                    placeholder="Enter medical history, if available"
                                    rows="4"
                                />
                            </div>

                        </div>
                    </section>

                    {/* FORM ACTIONS */}

                    <div className="edit-patient-buttons">
                        <p className="edit-patient-required-note">
                            <span>*</span> Required fields
                        </p>

                        <div className="edit-patient-action-group">

                            <button
                                type="button"
                                className="edit-patient-cancel-btn"
                                onClick={() => navigate("/patients")}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="edit-patient-save-btn"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <span className="edit-patient-button-spinner" />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <span>✓</span>
                                        Save Changes
                                    </>
                                )}
                            </button>

                        </div>
                    </div>

                </form>

                {/* FOOTER */}

                <footer className="edit-patient-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Patient Management</span>
                </footer>

            </main>
        </div>
    );
}

export default EditPatient;