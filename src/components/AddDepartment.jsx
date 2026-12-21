import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./AddDepartment.css";

function AddDepartment() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [departmentImage, setDepartmentImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [saving, setSaving] = useState(false);

    // Create and clean up the selected image preview URL
    useEffect(() => {
        if (!departmentImage) {
            setImagePreview("");
            return;
        }

        const previewUrl = URL.createObjectURL(departmentImage);
        setImagePreview(previewUrl);

        return () => {
            URL.revokeObjectURL(previewUrl);
        };
    }, [departmentImage]);

    const handleSave = async (e) => {
        e.preventDefault();

        if (saving) return;

        const token = localStorage.getItem("access");

        if (!token) {
            window.alert("Please login first.");
            navigate("/");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("name", name.trim());
            formData.append("description", description.trim());

            if (departmentImage) {
                formData.append(
                    "department_image",
                    departmentImage
                );
            }

            const response = await axios.post(
                "http://127.0.0.1:8000/api/department/",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("Success:", response.data);

            window.alert("Department Added Successfully");

            setName("");
            setDescription("");
            setDepartmentImage(null);

            navigate("/departments");
        } catch (error) {
            console.error("Department save error:", error);
            console.error("Status:", error.response?.status);
            console.error("Backend:", error.response?.data);

            if (error.response?.data) {
                window.alert(
                    JSON.stringify(error.response.data, null, 2)
                );
            } else {
                window.alert(error.message);
            }
        } finally {
            setSaving(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (file) {
            setDepartmentImage(file);
        }
    };

    const handleRemoveImage = () => {
        setDepartmentImage(null);

        const fileInput = document.getElementById(
            "department-image-input"
        );

        if (fileInput) {
            fileInput.value = "";
        }
    };

    return (
        <div className="add-department-page">
            {/* TOP NAVIGATION */}
            <header className="add-department-topbar">
                <Link
                    to="/admin-dashboard"
                    className="add-department-brand"
                    aria-label="Go to dashboard"
                >
                    <div className="add-brand-logo">M</div>

                    <div className="add-brand-text">
                        <h2>
                            Medicade<span>.</span>
                        </h2>
                        <p>Hospital Management System</p>
                    </div>
                </Link>

                <div className="add-admin-status">
                    <span className="add-status-dot"></span>
                    Admin Portal
                </div>
            </header>

            {/* MAIN CONTENT */}
            <main className="add-department-content">
                {/* BREADCRUMB */}
                <nav
                    className="add-department-navigation"
                    aria-label="Breadcrumb"
                >
                    <Link
                        to="/departments"
                        className="add-back-link"
                    >
                        Back to Departments
                    </Link>

                    <div className="add-breadcrumb">
                        <Link to="/admin-dashboard">
                            Dashboard
                        </Link>

                        <span>/</span>

                        <Link to="/departments">
                            Departments
                        </Link>

                        <span>/</span>

                        <span className="add-breadcrumb-current">
                            Add Department
                        </span>
                    </div>
                </nav>

                {/* PAGE HEADER */}
                <section className="add-department-heading">
                    <div className="add-heading-eyebrow">
                        <span></span>
                        DEPARTMENT MANAGEMENT
                    </div>

                    <h1>
                        Add <span>Department</span>
                    </h1>

                    <p>
                        Create a new department and add its
                        information to your hospital directory.
                    </p>
                </section>

                {/* FORM LAYOUT */}
                <section className="add-department-layout">
                    <div className="add-form-card">
                        <div className="add-form-header">
                            <div>
                                <h2>Department Information</h2>
                                <p>
                                    Enter the details below to create
                                    a department.
                                </p>
                            </div>

                            <span className="add-required-note">
                                * Required fields
                            </span>
                        </div>

                        <form
                            className="add-department-form"
                            onSubmit={handleSave}
                        >
                            {/* DEPARTMENT NAME */}
                            <div className="add-form-group">
                                <label htmlFor="department-name">
                                    Department Name
                                    <span className="required-mark">
                                        *
                                    </span>
                                </label>

                                <input
                                    id="department-name"
                                    type="text"
                                    placeholder="Enter department name"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    required
                                    maxLength={150}
                                    autoComplete="off"
                                />

                                <small>
                                    Enter the official name of the
                                    department.
                                </small>
                            </div>

                            {/* DESCRIPTION */}
                            <div className="add-form-group">
                                <label htmlFor="department-description">
                                    Description
                                    <span className="required-mark">
                                        *
                                    </span>
                                </label>

                                <textarea
                                    id="department-description"
                                    placeholder="Describe the department and its services"
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    required
                                    rows={5}
                                />

                                <small>
                                    Provide a short description of the
                                    department.
                                </small>
                            </div>

                            {/* IMAGE UPLOAD */}
                            <div className="add-form-group">
                                <label htmlFor="department-image-input">
                                    Department Image
                                </label>

                                <div className="add-image-upload-box">
                                    <input
                                        id="department-image-input"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                    />

                                    <small>
                                        Select an image from your device.
                                        Supported formats depend on your
                                        browser and backend configuration.
                                    </small>
                                </div>

                                {imagePreview && (
                                    <div className="add-image-preview">
                                        <img
                                            src={imagePreview}
                                            alt="Department preview"
                                        />

                                        <div className="add-preview-details">
                                            <strong>
                                                Selected Image
                                            </strong>

                                            <span>
                                                {departmentImage?.name}
                                            </span>

                                            <button
                                                type="button"
                                                className="add-remove-image-btn"
                                                onClick={handleRemoveImage}
                                            >
                                                Remove Image
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* FORM ACTIONS */}
                            <div className="add-form-actions">
                                <Link
                                    to="/departments"
                                    className="add-cancel-btn"
                                >
                                    Cancel
                                </Link>

                                <button
                                    type="submit"
                                    className="add-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving Department..."
                                        : "Save Department"}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* INFORMATION PANEL */}
                    <aside className="add-department-side-panel">
                        <div className="add-side-panel-line"></div>

                        <div className="add-side-panel-content">
                            <span className="add-side-eyebrow">
                                DEPARTMENT SETUP
                            </span>

                            <h2>
                                Keep your hospital directory organized.
                            </h2>

                            <p>
                                Maintain clear department names,
                                descriptions, and relevant images to
                                make hospital information easier to
                                manage.
                            </p>

                            <div className="add-side-divider"></div>

                            <div className="add-side-detail">
                                <span className="add-side-number">
                                    01
                                </span>

                                <div>
                                    <strong>Department Details</strong>
                                    <p>
                                        Add a clear name and description.
                                    </p>
                                </div>
                            </div>

                            <div className="add-side-detail">
                                <span className="add-side-number">
                                    02
                                </span>

                                <div>
                                    <strong>Department Image</strong>
                                    <p>
                                        Add an image to identify the
                                        department visually.
                                    </p>
                                </div>
                            </div>

                            <div className="add-side-divider"></div>

                            <p className="add-side-footer">
                                Fields marked with * are required.
                            </p>
                        </div>
                    </aside>
                </section>

                {/* FOOTER */}
                <footer className="add-department-footer">
                    <div className="add-footer-brand">
                        <span>Medicade</span>
                        <span className="add-footer-divider"></span>
                        <span>Hospital ERP</span>
                    </div>

                    <p>Department Management</p>
                </footer>
            </main>
        </div>
    );
}

export default AddDepartment;