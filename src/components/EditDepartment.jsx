import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./EditDepartment.css";

const API_URL = "http://127.0.0.1:8000/api";
const MEDIA_URL = "http://127.0.0.1:8000";

function EditDepartment() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [departmentImage, setDepartmentImage] = useState(null);
    const [existingImage, setExistingImage] = useState("");
    const [imagePreview, setImagePreview] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Get the correct image URL whether backend returns
    // a relative media path or a full URL.
    const getImageUrl = (image) => {
        if (!image) return "";

        if (image.startsWith("http://") || image.startsWith("https://")) {
            return image;
        }

        return `${MEDIA_URL}${image.startsWith("/") ? "" : "/"}${image}`;
    };

    // Fetch department details
    useEffect(() => {
        let cancelled = false;

        const fetchDepartment = async () => {
            setLoading(true);
            setError("");

            try {
                const token = localStorage.getItem("access");

                if (!token) {
                    navigate("/");
                    return;
                }

                const response = await axios.get(
                    `${API_URL}/department/${id}/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (cancelled) return;

                setName(response.data.name || "");
                setDescription(response.data.description || "");

                const image = getImageUrl(
                    response.data.department_image || ""
                );

                setExistingImage(image);
                setImagePreview(image);
            } catch (err) {
                if (cancelled) return;

                console.error("Get Department Error:", err);

                setError(
                    err.response?.data?.detail ||
                    "Unable to load department details. Please try again."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchDepartment();

        return () => {
            cancelled = true;
        };
    }, [id, navigate]);

    // Image selection and preview
    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            window.alert("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        setDepartmentImage(file);

        const previewUrl = URL.createObjectURL(file);
        setImagePreview(previewUrl);
    };

    // Clean up temporary image preview URLs
    useEffect(() => {
        if (imagePreview && imagePreview.startsWith("blob:")) {
            return () => URL.revokeObjectURL(imagePreview);
        }
    }, [imagePreview]);

    // Update department
    const handleUpdate = async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("access");

        if (!token) {
            window.alert("Please login first.");
            navigate("/");
            return;
        }

        if (!name.trim()) {
            window.alert("Please enter a department name.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const formData = new FormData();

            formData.append("name", name.trim());
            formData.append("description", description.trim());

            if (departmentImage) {
                formData.append("department_image", departmentImage);
            }

            await axios.put(
                `${API_URL}/department/update/${id}/`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            window.alert("Department updated successfully.");
            navigate("/departments");
        } catch (err) {
            console.error("Update Department Error:", err);
            console.error("Backend response:", err.response?.data);

            const backendData = err.response?.data;

            if (backendData && typeof backendData === "object") {
                const messages = Object.entries(backendData)
                    .map(([field, value]) => {
                        const text = Array.isArray(value)
                            ? value.join(", ")
                            : typeof value === "string"
                            ? value
                            : JSON.stringify(value);

                        return `${field}: ${text}`;
                    })
                    .join("\n");

                setError(
                    messages || "Unable to update department."
                );
            } else {
                setError(
                    err.message || "Unable to update department."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="edit-department-page">
                <div className="edit-loading-state">
                    <div className="edit-loading-spinner"></div>
                    <h2>Loading Department</h2>
                    <p>Please wait while department details are loaded.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="edit-department-page">

            {/* NAVBAR */}
            <header className="edit-department-navbar">
                <Link
                    to="/departments"
                    className="edit-brand"
                    aria-label="Medicade departments"
                >
                    <div className="edit-brand-logo">
                        <svg
                            viewBox="0 0 48 48"
                            width="29"
                            height="29"
                            fill="none"
                            aria-hidden="true"
                        >
                            <rect
                                x="19"
                                y="7"
                                width="10"
                                height="34"
                                rx="2.5"
                                fill="white"
                            />
                            <rect
                                x="7"
                                y="19"
                                width="34"
                                height="10"
                                rx="2.5"
                                fill="white"
                            />
                        </svg>
                    </div>

                    <div className="edit-brand-text">
                        <h2>Medicade<span>.</span></h2>
                        <p>Hospital Management System</p>
                    </div>
                </Link>

                <div className="edit-navbar-right">
                    <div className="edit-admin-status">
                        <span className="edit-status-dot"></span>
                        <span>Admin Portal</span>
                    </div>

                    <div className="edit-navbar-divider"></div>

                    <div className="edit-admin-profile">
                        <div className="edit-admin-avatar">
                            <svg
                                viewBox="0 0 24 24"
                                width="22"
                                height="22"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="8" r="3.5" />
                                <path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6" />
                            </svg>
                            <span className="edit-avatar-online"></span>
                        </div>

                        <div className="edit-admin-info">
                            <strong>Hospital Admin</strong>
                            <span>System Administrator</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* PAGE CONTENT */}
            <main className="edit-department-content">

                {/* NAVIGATION */}
                <div className="edit-page-navigation">
                    <button
                        type="button"
                        className="edit-back-button"
                        onClick={() => navigate("/departments")}
                    >
                        <span>←</span>
                        Back to Departments
                    </button>

                    <div className="edit-breadcrumb">
                        <Link to="/admin-dashboard">Dashboard</Link>
                        <span>/</span>
                        <Link to="/departments">Departments</Link>
                        <span>/</span>
                        <strong>Edit Department</strong>
                    </div>
                </div>

                {/* PAGE HEADER */}
                <section className="edit-page-header">
                    <div>
                        <div className="edit-page-eyebrow">
                            <span></span>
                            DEPARTMENT MANAGEMENT
                        </div>

                        <h1>Edit Department</h1>

                        <p>
                            Update department information and manage its
                            details with ease.
                        </p>
                    </div>

                    <div className="edit-record-badge">
                        <span className="edit-record-dot"></span>
                        Editing Department #{id}
                    </div>
                </section>

                {/* FORM LAYOUT */}
                <form
                    className="edit-department-form"
                    onSubmit={handleUpdate}
                >
                    <div className="edit-form-layout">

                        {/* LEFT: FORM FIELDS */}
                        <section className="edit-form-card">
                            <div className="edit-card-heading">
                                <div className="edit-heading-icon">
                                    <svg
                                        viewBox="0 0 24 24"
                                        width="22"
                                        height="22"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M12 20h9" />
                                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                                    </svg>
                                </div>

                                <div>
                                    <h2>Department Information</h2>
                                    <p>
                                        Update the details for this department.
                                    </p>
                                </div>
                            </div>

                            {error && (
                                <div
                                    className="edit-error-message"
                                    role="alert"
                                >
                                    <strong>Unable to update</strong>
                                    <pre>{error}</pre>
                                </div>
                            )}

                            <div className="edit-form-fields">
                                <div className="edit-field">
                                    <label htmlFor="department-name">
                                        Department Name
                                        <span>*</span>
                                    </label>

                                    <input
                                        id="department-name"
                                        type="text"
                                        placeholder="Enter department name"
                                        value={name}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        maxLength={150}
                                        required
                                    />

                                    <small>
                                        Use the official name of the department.
                                    </small>
                                </div>

                                <div className="edit-field">
                                    <label htmlFor="department-description">
                                        Description
                                        <span>*</span>
                                    </label>

                                    <textarea
                                        id="department-description"
                                        placeholder="Describe the department and its services..."
                                        value={description}
                                        onChange={(event) =>
                                            setDescription(event.target.value)
                                        }
                                        rows={6}
                                        required
                                    />

                                    <small>
                                        Provide a short description of this
                                        department.
                                    </small>
                                </div>
                            </div>

                            <div className="edit-form-footer">
                                <p>
                                    <span>*</span> Required fields
                                </p>

                                <div className="edit-form-actions">
                                    <button
                                        type="button"
                                        className="edit-cancel-button"
                                        onClick={() =>
                                            navigate("/departments")
                                        }
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="edit-save-button"
                                        disabled={saving}
                                    >
                                        {saving ? (
                                            <>
                                                <span className="edit-button-spinner"></span>
                                                Updating...
                                            </>
                                        ) : (
                                            <>
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    width="17"
                                                    height="17"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    aria-hidden="true"
                                                >
                                                    <path d="M20 7 10 17l-5-5" />
                                                </svg>
                                                Update Department
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </section>

                        {/* RIGHT: IMAGE PANEL */}
                        <aside className="edit-image-card">
                            <div className="edit-image-heading">
                                <div className="edit-heading-icon image-heading-icon">
                                    <svg
                                        viewBox="0 0 24 24"
                                        width="22"
                                        height="22"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <rect
                                            x="3"
                                            y="3"
                                            width="18"
                                            height="18"
                                            rx="3"
                                        />
                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                        <path d="m21 15-5-5L5 21" />
                                    </svg>
                                </div>

                                <div>
                                    <h2>Department Image</h2>
                                    <p>Update the department image</p>
                                </div>
                            </div>

                            <div className="edit-image-preview">
                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt="Department preview"
                                    />
                                ) : (
                                    <div className="edit-image-placeholder">
                                        <div className="placeholder-icon">
                                            ✚
                                        </div>
                                        <strong>No image selected</strong>
                                        <span>
                                            Choose an image to preview it here.
                                        </span>
                                    </div>
                                )}
                            </div>

                            <label
                                htmlFor="department-image"
                                className="edit-image-upload-button"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    width="17"
                                    height="17"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M12 16V4" />
                                    <path d="m7 9 5-5 5 5" />
                                    <path d="M4 16v4h16v-4" />
                                </svg>
                                Choose Image
                            </label>

                            <input
                                id="department-image"
                                className="edit-hidden-file-input"
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                            />

                            <p className="edit-image-help">
                                Supported formats: JPG, PNG, WEBP.
                                Select a new image only if you want to
                                replace the existing one.
                            </p>

                            {departmentImage && (
                                <div className="edit-selected-file">
                                    <span className="selected-file-check">
                                        ✓
                                    </span>

                                    <div>
                                        <strong>New image selected</strong>
                                        <span>
                                            {departmentImage.name}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className="edit-image-tip">
                                <span className="image-tip-icon">i</span>
                                <p>
                                    The existing image will be kept if you
                                    do not choose a new file.
                                </p>
                            </div>
                        </aside>
                    </div>
                </form>

                {/* FOOTER */}
                <footer className="edit-department-footer">
                    <div>
                        <span className="edit-footer-logo">✚</span>
                        <span>
                            Medicade <b>Hospital ERP</b>
                        </span>
                    </div>

                    <span>Department Management</span>
                </footer>
            </main>
        </div>
    );
}

export default EditDepartment;