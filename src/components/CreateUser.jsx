
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateUser.css";

const API_URL = "http://127.0.0.1:8000/api/register/";

function CreateUser() {
    const navigate = useNavigate();

    const initialFormData = {
        fullName: "",
        username: "",
        email: "",
        phone: "",
        role: "",
        doctorDepartment: "",
        specialization: "",
        registrationNumber: "",
        qualification: "",
        experience: "",
        consultationFee: "",
        consultationDays: [],
        consultationStartTime: "",
        consultationEndTime: "",
        password: "",
        confirmPassword: "",
        active: true,
    };

    const [formData, setFormData] = useState(initialFormData);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));

        setError("");
        setSuccess("");
    };

    const handleRoleChange = (e) => {
        const value = e.target.value;

        setFormData((prev) => ({
            ...prev,
            role: value,
            ...(value !== "doctor"
                ? {
                    doctorDepartment: "",
                    specialization: "",
                    registrationNumber: "",
                    qualification: "",
                    experience: "",
                    consultationFee: "",
                    consultationDays: [],
                    consultationStartTime: "",
                    consultationEndTime: "",
                }
                : {}),
        }));

        setError("");
        setSuccess("");
    };

    const handleDayChange = (e) => {
        const { value, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            consultationDays: checked
                ? [...prev.consultationDays, value]
                : prev.consultationDays.filter((day) => day !== value),
        }));

        setError("");
        setSuccess("");
    };

    const resetForm = () => {
        setFormData(initialFormData);
        setShowPassword(false);
        setShowConfirmPassword(false);
    };

    const getErrorMessage = (data) => {
        if (!data) return "User creation failed.";

        if (typeof data === "string") return data;

        if (data.detail) return data.detail;

        return Object.entries(data)
            .map(([key, value]) => {
                const message = Array.isArray(value)
                    ? value.join(", ")
                    : typeof value === "object" && value !== null
                        ? JSON.stringify(value)
                        : String(value);

                return `${key}: ${message}`;
            })
            .join(" | ") || "User creation failed.";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (
            !formData.fullName.trim() ||
            !formData.username.trim() ||
            !formData.email.trim() ||
            !formData.role ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        if (formData.role === "doctor") {
            if (
                !formData.doctorDepartment ||
                !formData.specialization ||
                !formData.qualification.trim()
            ) {
                setError("Please fill in all required doctor information.");
                return;
            }

            if (
                formData.consultationStartTime &&
                formData.consultationEndTime &&
                formData.consultationStartTime >= formData.consultationEndTime
            ) {
                setError("End time must be later than start time.");
                return;
            }
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        const payload = {
            username: formData.username.trim(),
            email: formData.email.trim(),
            password: formData.password,
            role: formData.role,
            phone: formData.phone.trim(),
            active: formData.active,
        };

        if (formData.role === "doctor") {
            payload.name = formData.fullName.trim();
            payload.department = Number(formData.doctorDepartment);
            payload.specialisation = formData.specialization;
            payload.registration_number =
                formData.registrationNumber.trim();
            payload.qualification = formData.qualification.trim();
            payload.experience = Number(formData.experience || 0);
            payload.consultation_fee =
                Number(formData.consultationFee || 0);
            payload.consultation_days = formData.consultationDays;
            payload.consultation_start_time =
                formData.consultationStartTime || null;
            payload.consultation_end_time =
                formData.consultationEndTime || null;
        }

        setLoading(true);

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const responseData = await response.json().catch(() => null);

            console.log("REGISTER STATUS:", response.status);
            console.log("REGISTER RESPONSE:", responseData);

            if (!response.ok) {
                throw new Error(getErrorMessage(responseData));
            }

            if (!responseData || !responseData.id) {
                throw new Error(
                    "API response did not contain a valid created user ID. Please verify the backend response."
                );
            }

            if (formData.role === "doctor") {
                setSuccess(
                    `Doctor account created successfully! Username: ${responseData.username}`
                );
            } else {
                setSuccess(
                    `User account created successfully! Username: ${responseData.username}`
                );
            }

            resetForm();

        } catch (err) {
            console.error("Registration error:", err);
            setError(err.message || "Unable to create user.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-user-page">
            <div className="create-user-container">

                <div className="create-user-topbar">
                    <div>
                        <div className="eyebrow">USER MANAGEMENT</div>
                        <h1>Create New User</h1>
                        <p>
                            Create a hospital account with the required access.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="back-btn"
                        onClick={() => navigate("/admin-dashboard")}
                    >
                        ← Dashboard
                    </button>
                </div>

                <div className="create-user-card">

                    <div className="create-user-card-header">
                        <h2>User Information</h2>
                        <p>
                            Enter the details required to create a new account.
                        </p>
                    </div>

                    {error && (
                        <div className="message message-error" role="alert">
                            <span>!</span>
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="message message-success" role="status">
                            <span>✓</span>
                            {success}
                        </div>
                    )}

                    <form
                        className="create-user-form"
                        onSubmit={handleSubmit}
                    >

                        {/* PERSONAL INFORMATION */}
                        <section className="form-section">
                            <div className="section-heading">
                                <h2>Personal Information</h2>
                                <span>Basic user details</span>
                            </div>

                            <div className="form-grid">

                                <div className="field">
                                    <label htmlFor="fullName">
                                        Full Name <b>*</b>
                                    </label>
                                    <input
                                        id="fullName"
                                        name="fullName"
                                        type="text"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label htmlFor="username">
                                        Username <b>*</b>
                                    </label>
                                    <input
                                        id="username"
                                        name="username"
                                        type="text"
                                        value={formData.username}
                                        onChange={handleChange}
                                        placeholder="Enter username"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label htmlFor="email">
                                        Email Address <b>*</b>
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter email address"
                                        required
                                    />
                                </div>

                                <div className="field">
                                    <label htmlFor="phone">
                                        Phone Number
                                    </label>
                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="Enter phone number"
                                    />
                                </div>

                            </div>
                        </section>

                        {/* HOSPITAL ACCESS */}
                        <section className="form-section">
                            <div className="section-heading">
                                <h2>Hospital Access</h2>
                                <span>Select the user role</span>
                            </div>

                            <div className="form-grid single-field-grid">
                                <div className="field">
                                    <label htmlFor="role">
                                        User Role <b>*</b>
                                    </label>

                                    <select
                                        id="role"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleRoleChange}
                                        required
                                    >
                                        <option value="">
                                            Select user role
                                        </option>
                                        <option value="admin">
                                            Administrator
                                        </option>
                                        <option value="doctor">Doctor</option>
                                        <option value="receptionist">
                                            Receptionist
                                        </option>
                                        <option value="pharmacist">
                                            Pharmacist
                                        </option>
                                    </select>
                                </div>
                            </div>
                        </section>

                        {/* DOCTOR DETAILS */}
                        {formData.role === "doctor" && (
                            <section className="form-section doctor-details">

                                <div className="section-heading">
                                    <h2>Doctor Details</h2>
                                    <span>
                                        Shown only when Doctor is selected
                                    </span>
                                </div>

                                <div className="doctor-grid">

                                    <div className="field">
                                        <label htmlFor="doctorDepartment">
                                            Department <b>*</b>
                                        </label>

                                        <select
                                            id="doctorDepartment"
                                            name="doctorDepartment"
                                            value={formData.doctorDepartment}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">
                                                Select department
                                            </option>
                                            <option value="9">Cardiology</option>
                                            <option value="10">Neurology</option>
                                            <option value="12">Pediatrics</option>
                                            <option value="13">Dermatology</option>
                                            <option value="14">Gynecology</option>
                                            <option value="15">General Medicine</option>
                                            <option value="16">Ophthalmology</option>
                                            <option value="17">ENT</option>
                                            <option value="18">Urology</option>
                                            <option value="19">Pulmonology</option>
                                            <option value="20">Psychiatry</option>
                                            <option value="21">Radiology</option>
                                        </select>
                                    </div>

                                    <div className="field">
                                        <label htmlFor="specialization">
                                            Specialization <b>*</b>
                                        </label>

                                        <select
                                            id="specialization"
                                            name="specialization"
                                            value={formData.specialization}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">
                                                Select specialization
                                            </option>
                                            <option value="General Medicine">General Medicine</option>
                                            <option value="Cardiology">Cardiology</option>
                                            <option value="Neurology">Neurology</option>
                                            <option value="Orthopedics">Orthopedics</option>
                                            <option value="Dermatology">Dermatology</option>
                                            <option value="Pediatrics">Pediatrics</option>
                                            <option value="Gynecology">Gynecology</option>
                                            <option value="Obstetrics">Obstetrics</option>
                                            <option value="Psychiatry">Psychiatry</option>
                                            <option value="Ophthalmology">Ophthalmology</option>
                                            <option value="ENT">ENT</option>
                                            <option value="Dentistry">Dentistry</option>
                                            <option value="Radiology">Radiology</option>
                                            <option value="Anesthesiology">Anesthesiology</option>
                                            <option value="Oncology">Oncology</option>
                                        </select>
                                    </div>

                                    <div className="field">
                                        <label htmlFor="registrationNumber">
                                            Medical Registration Number
                                        </label>
                                        <input
                                            id="registrationNumber"
                                            name="registrationNumber"
                                            type="text"
                                            value={formData.registrationNumber}
                                            onChange={handleChange}
                                            placeholder="Enter registration number"
                                        />
                                    </div>

                                    <div className="field">
                                        <label htmlFor="qualification">
                                            Qualification <b>*</b>
                                        </label>
                                        <input
                                            id="qualification"
                                            name="qualification"
                                            type="text"
                                            value={formData.qualification}
                                            onChange={handleChange}
                                            placeholder="e.g. MBBS, MD"
                                            required
                                        />
                                    </div>

                                    <div className="field">
                                        <label htmlFor="experience">
                                            Experience
                                        </label>
                                        <input
                                            id="experience"
                                            name="experience"
                                            type="number"
                                            min="0"
                                            value={formData.experience}
                                            onChange={handleChange}
                                            placeholder="Years"
                                        />
                                    </div>

                                    <div className="field">
                                        <label htmlFor="consultationFee">
                                            Consultation Fee
                                        </label>
                                        <input
                                            id="consultationFee"
                                            name="consultationFee"
                                            type="number"
                                            min="0"
                                            value={formData.consultationFee}
                                            onChange={handleChange}
                                            placeholder="Enter fee"
                                        />
                                    </div>

                                    <div className="field">
                                        <label htmlFor="consultationStartTime">
                                            Start Time
                                        </label>
                                        <input
                                            id="consultationStartTime"
                                            name="consultationStartTime"
                                            type="time"
                                            value={formData.consultationStartTime}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className="field">
                                        <label htmlFor="consultationEndTime">
                                            End Time
                                        </label>
                                        <input
                                            id="consultationEndTime"
                                            name="consultationEndTime"
                                            type="time"
                                            value={formData.consultationEndTime}
                                            onChange={handleChange}
                                        />
                                    </div>

                                </div>

                                <div className="days-area">
                                    <label>Consultation Days</label>

                                    <div className="days">
                                        {[
                                            "Monday",
                                            "Tuesday",
                                            "Wednesday",
                                            "Thursday",
                                            "Friday",
                                            "Saturday",
                                            "Sunday",
                                        ].map((day) => (
                                            <label className="day" key={day}>
                                                <input
                                                    type="checkbox"
                                                    value={day}
                                                    checked={formData.consultationDays.includes(day)}
                                                    onChange={handleDayChange}
                                                />
                                                <span>{day}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                            </section>
                        )}

                        {/* ACCOUNT SECURITY */}
                        <section className="form-section">
                            <div className="section-heading">
                                <h2>Account Security</h2>
                                <span>Password and account status</span>
                            </div>

                            <div className="form-grid">

                                <div className="field">
                                    <label htmlFor="password">
                                        Password <b>*</b>
                                    </label>

                                    <div className="password-field">
                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Create password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>

                                    <small>Minimum 8 characters.</small>
                                </div>

                                <div className="field">
                                    <label htmlFor="confirmPassword">
                                        Confirm Password <b>*</b>
                                    </label>

                                    <div className="password-field">
                                        <input
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            placeholder="Confirm password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                                        >
                                            {showConfirmPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                </div>

                            </div>
                        </section>

                        {/* ACCOUNT STATUS */}
                        <label className="active-user">
                            <input
                                type="checkbox"
                                name="active"
                                checked={formData.active}
                                onChange={handleChange}
                            />
                            <span>
                                Activate this user account immediately
                            </span>
                        </label>

                        {/* BUTTONS */}
                        <div className="form-actions">

                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => navigate("/admin-dashboard")}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="submit-btn"
                                disabled={loading}
                            >
                                {loading ? "Creating..." : "Create User"}
                            </button>

                        </div>

                    </form>
                </div>

                <div className="create-user-footer">
                    © 2026 Hospital ERP · Secure Hospital Management System
                </div>

            </div>
        </div>
    );
}

export default CreateUser;
