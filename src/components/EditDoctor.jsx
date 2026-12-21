import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";

import "./EditDoctor.css";

const API_URL = "http://127.0.0.1:8000";

function EditDoctor() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [specialisation, setSpecialisation] = useState("");
    const [qualification, setQualification] = useState("");
    const [experience, setExperience] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [department, setDepartment] = useState("");

    const [doctorImage, setDoctorImage] = useState(null);
    const [existingImage, setExistingImage] = useState("");
    const [departments, setDepartments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [loadError, setLoadError] = useState("");

    const token =
        localStorage.getItem("access") ||
        localStorage.getItem("access_token");

    // Convert relative image paths into full URLs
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

    // Load doctor details and department list
    useEffect(() => {
        let isMounted = true;

        const loadData = async () => {
            setLoading(true);
            setLoadError("");

            try {
                if (!token) {
                    navigate("/");
                    return;
                }

                const doctorResponse = await axios.get(
                    `${API_URL}/api/doctor/${id}/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const doctor = doctorResponse.data;

                if (!isMounted) return;

                setName(
                    doctor.name ||
                    doctor.doctor_name ||
                    doctor.full_name ||
                    doctor.user?.name ||
                    ""
                );

                setSpecialisation(doctor.specialisation || "");
                setQualification(doctor.qualification || "");
                setExperience(
                    doctor.experience ?? ""
                );
                setAddress(doctor.address || "");

                setPhone(
                    doctor.phone ||
                    doctor.user?.phone ||
                    ""
                );

                setEmail(
                    doctor.email ||
                    doctor.user?.email ||
                    ""
                );

                if (doctor.department?.id != null) {
                    setDepartment(String(doctor.department.id));
                } else if (doctor.department != null) {
                    setDepartment(String(doctor.department));
                } else if (doctor.department_id != null) {
                    setDepartment(String(doctor.department_id));
                } else {
                    setDepartment("");
                }

                setExistingImage(
                    getDoctorImageUrl(doctor.doctor_image || "")
                );

                const departmentResponse = await axios.get(
                    `${API_URL}/api/department-list/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!isMounted) return;

                const departmentData = departmentResponse.data;
                const departmentList = Array.isArray(departmentData)
                    ? departmentData
                    : Array.isArray(departmentData?.results)
                    ? departmentData.results
                    : [];

                setDepartments(departmentList);
            } catch (error) {
                console.error(
                    "Doctor Loading Error:",
                    error.response?.data || error
                );

                if (!isMounted) return;

                if (error.response?.status === 401) {
                    localStorage.removeItem("access");
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh");
                    localStorage.removeItem("refresh_token");

                    navigate("/");
                    return;
                }

                setLoadError(
                    error.response?.data?.detail ||
                    error.response?.data?.error ||
                    `Doctor details could not be loaded. Status: ${
                        error.response?.status || "Unknown"
                    }`
                );
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        if (id) {
            loadData();
        } else {
            setLoadError("Doctor ID is missing.");
            setLoading(false);
        }

        return () => {
            isMounted = false;
        };
    }, [id, navigate, token]);

    // Handle image selection
    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            window.alert("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        setDoctorImage(file);
    };

    // Update doctor
    const handleUpdate = async (event) => {
        event.preventDefault();

        if (!name.trim()) {
            window.alert("Doctor name is required.");
            return;
        }

        if (!department) {
            window.alert("Please select a department.");
            return;
        }

        if (!token) {
            window.alert("Please login again.");
            navigate("/");
            return;
        }

        try {
            setUpdating(true);

            const formData = new FormData();

            formData.append("name", name.trim());
            formData.append("specialisation", specialisation);
            formData.append("qualification", qualification);
            formData.append("experience", experience);
            formData.append("address", address);
            formData.append("phone", phone);
            formData.append("email", email);
            formData.append("department", department);

            if (doctorImage) {
                formData.append("doctor_image", doctorImage);
            }

            const response = await axios.put(
                `${API_URL}/api/doctor/update/${id}/`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            console.log("Update Response:", response.data);

            window.alert("Doctor Updated Successfully");
            navigate("/doctors");
        } catch (error) {
            console.error(
                "Doctor Update Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh");
                localStorage.removeItem("refresh_token");

                window.alert("Session expired. Please login again.");
                navigate("/");
                return;
            }

            const backendError = error.response?.data;
            const message =
                backendError?.detail ||
                backendError?.error ||
                (backendError
                    ? JSON.stringify(backendError)
                    : `Update failed. Status: ${
                          error.response?.status || "Unknown"
                      }`);

            window.alert(message);
        } finally {
            setUpdating(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="edit-doctor-page">
                <main className="edit-doctor-main">
                    <div className="edit-dashboard-row">
                        <Link
                            to="/admin-dashboard"
                            className="edit-dashboard-button"
                        >
                            <span>←</span> Back to Dashboard
                        </Link>
                    </div>

                    <div className="edit-state-card">
                        <div className="edit-spinner" />
                        <h2>Loading Doctor Details</h2>
                        <p>Please wait while we load the information.</p>
                    </div>
                </main>
            </div>
        );
    }

    // Loading error state
    if (loadError) {
        return (
            <div className="edit-doctor-page">
                <main className="edit-doctor-main">
                    <div className="edit-dashboard-row">
                        <Link
                            to="/admin-dashboard"
                            className="edit-dashboard-button"
                        >
                            <span>←</span> Back to Dashboard
                        </Link>
                    </div>

                    <div className="edit-state-card">
                        <div className="edit-error-icon">!</div>
                        <h2>Unable to Load Doctor</h2>
                        <p>{loadError}</p>

                        <button
                            type="button"
                            className="edit-cancel-button"
                            onClick={() => navigate("/doctors")}
                        >
                            Back to Doctor List
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="edit-doctor-page">
            <main className="edit-doctor-main">
                {/* DASHBOARD BUTTON ONLY */}
                <div className="edit-dashboard-row">
                    <Link
                        to="/admin-dashboard"
                        className="edit-dashboard-button"
                    >
                        <span>←</span> Back to Dashboard
                    </Link>
                </div>

                {/* PAGE HEADING */}
                <div className="edit-doctor-heading">
                    <div>
                        <span className="edit-doctor-eyebrow">
                            HOSPITAL ERP / DOCTOR MANAGEMENT
                        </span>

                        <h1>Edit Doctor</h1>

                        <p>
                            Update the doctor's professional and contact
                            information.
                        </p>
                    </div>

                    <div className="edit-record-badge">
                        <span className="edit-record-dot" />
                        Doctor ID: {id}
                    </div>
                </div>

                {/* FORM CARD */}
                <form
                    className="edit-doctor-card"
                    onSubmit={handleUpdate}
                >
                    <div className="edit-card-heading">
                        <div className="edit-card-icon">✎</div>

                        <div>
                            <h2>Doctor Information</h2>
                            <p>
                                Update the required fields below and save
                                your changes.
                            </p>
                        </div>
                    </div>

                    {/* IMAGE SECTION */}
                    <div className="edit-image-section">
                        <div className="edit-image-preview">
                            {doctorImage ? (
                                <img
                                    src={URL.createObjectURL(doctorImage)}
                                    alt="Selected doctor"
                                />
                            ) : existingImage ? (
                                <img
                                    src={existingImage}
                                    alt={name || "Doctor"}
                                    onError={(event) => {
                                        event.currentTarget.style.display =
                                            "none";
                                    }}
                                />
                            ) : (
                                <span>
                                    {name.trim().charAt(0).toUpperCase() || "D"}
                                </span>
                            )}
                        </div>

                        <div className="edit-image-details">
                            <strong>Doctor Photo</strong>
                            <p>
                                Upload a new image if you need to change
                                the existing photo.
                            </p>

                            <label
                                htmlFor="doctor-image"
                                className="edit-image-upload-button"
                            >
                                Choose Image
                            </label>

                            <input
                                id="doctor-image"
                                className="edit-file-input"
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                            />

                            {doctorImage && (
                                <span className="edit-selected-file">
                                    {doctorImage.name}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* PERSONAL INFORMATION */}
                    <div className="edit-form-section">
                        <div className="edit-form-section-heading">
                            <span>01</span>
                            <h3>Personal Information</h3>
                        </div>

                        <div className="edit-form-grid">
                            <div className="edit-form-field">
                                <label htmlFor="doctor-name">
                                    Doctor Name <span>*</span>
                                </label>

                                <input
                                    id="doctor-name"
                                    type="text"
                                    value={name}
                                    placeholder="Enter doctor name"
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="edit-form-field">
                                <label htmlFor="doctor-email">
                                    Email Address
                                </label>

                                <input
                                    id="doctor-email"
                                    type="email"
                                    value={email}
                                    placeholder="Enter email address"
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                />
                            </div>

                            <div className="edit-form-field">
                                <label htmlFor="doctor-phone">
                                    Phone Number
                                </label>

                                <input
                                    id="doctor-phone"
                                    type="tel"
                                    value={phone}
                                    placeholder="Enter phone number"
                                    onChange={(event) =>
                                        setPhone(event.target.value)
                                    }
                                />
                            </div>

                            <div className="edit-form-field">
                                <label htmlFor="doctor-department">
                                    Department <span>*</span>
                                </label>

                                <select
                                    id="doctor-department"
                                    value={department}
                                    onChange={(event) =>
                                        setDepartment(event.target.value)
                                    }
                                    required
                                >
                                    <option value="">
                                        Select Department
                                    </option>

                                    {departments.map((dept) => (
                                        <option
                                            key={dept.id}
                                            value={String(dept.id)}
                                        >
                                            {dept.name ||
                                                dept.department_name ||
                                                `Department ${dept.id}`}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="edit-form-field edit-full-width">
                                <label htmlFor="doctor-address">
                                    Address
                                </label>

                                <textarea
                                    id="doctor-address"
                                    value={address}
                                    placeholder="Enter doctor address"
                                    rows={3}
                                    onChange={(event) =>
                                        setAddress(event.target.value)
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* PROFESSIONAL INFORMATION */}
                    <div className="edit-form-section">
                        <div className="edit-form-section-heading">
                            <span>02</span>
                            <h3>Professional Information</h3>
                        </div>

                        <div className="edit-form-grid">
                            <div className="edit-form-field">
                                <label htmlFor="doctor-specialisation">
                                    Specialisation
                                </label>

                                <input
                                    id="doctor-specialisation"
                                    type="text"
                                    value={specialisation}
                                    placeholder="Enter specialisation"
                                    onChange={(event) =>
                                        setSpecialisation(event.target.value)
                                    }
                                />
                            </div>

                            <div className="edit-form-field">
                                <label htmlFor="doctor-qualification">
                                    Qualification
                                </label>

                                <input
                                    id="doctor-qualification"
                                    type="text"
                                    value={qualification}
                                    placeholder="Enter qualification"
                                    onChange={(event) =>
                                        setQualification(event.target.value)
                                    }
                                />
                            </div>

                            <div className="edit-form-field">
                                <label htmlFor="doctor-experience">
                                    Experience (Years)
                                </label>

                                <input
                                    id="doctor-experience"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={experience}
                                    placeholder="Enter experience in years"
                                    onChange={(event) =>
                                        setExperience(event.target.value)
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* FORM ACTIONS */}
                    <div className="edit-form-actions">
                        <p className="edit-required-note">
                            <span>*</span> Required fields
                        </p>

                        <div className="edit-action-buttons">
                            <button
                                type="button"
                                className="edit-cancel-button"
                                onClick={() => navigate("/doctors")}
                                disabled={updating}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="edit-save-button"
                                disabled={updating}
                            >
                                {updating ? (
                                    <>
                                        <span className="edit-button-spinner" />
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

                <footer className="edit-doctor-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Doctor Management</span>
                </footer>
            </main>
        </div>
    );
}

export default EditDoctor;