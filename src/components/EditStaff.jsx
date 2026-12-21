
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    useParams,
    useNavigate,
    Link,
    useLocation,
} from "react-router-dom";

import "./EditStaff.css";

const API_BASE = "http://127.0.0.1:8000/api";

const roleOptions = [
    { value: "admin", label: "Admin" },
    { value: "doctor", label: "Doctor" },
    { value: "receptionist", label: "Receptionist" },
    { value: "pharmacist", label: "Pharmacist" },
];

const getToken = () =>
    localStorage.getItem("access") ||
    localStorage.getItem("access_token");

const firstValue = (...values) => {
    return values.find(
        (value) =>
            value !== null &&
            value !== undefined &&
            value !== ""
    ) ?? "";
};

// =========================================
// NORMALIZE SELECT VALUES
// =========================================

const normalizeSelectValue = (value) => {
    if (value === null || value === undefined) {
        return "";
    }

    if (typeof value === "object") {
        value =
            value.value ||
            value.name ||
            value.role ||
            "";
    }

    return String(value).trim().toLowerCase();
};

// =========================================
// EXTRACT STAFF DETAILS
// =========================================

const extractStaffData = (responseData) => {
    const staff =
        responseData?.staff ||
        responseData?.staff_details ||
        responseData?.data?.staff ||
        responseData?.data ||
        responseData;

    const user =
        staff?.user ||
        staff?.user_details ||
        staff?.profile?.user ||
        responseData?.user ||
        staff;

    const profile = staff?.profile || {};

    return {
        username: String(
            firstValue(
                staff?.username,
                staff?.user_name,
                user?.username,
                user?.user_name,
                profile?.username,
                profile?.user?.username
            )
        ),

        email: String(
            firstValue(
                staff?.email,
                user?.email,
                profile?.email,
                profile?.user?.email
            )
        ),

        role: normalizeSelectValue(
            firstValue(
                staff?.role,
                staff?.user_type,
                staff?.staff_role,
                user?.role,
                user?.user_type,
                profile?.role
            )
        ),

        phone: String(
            firstValue(
                staff?.phone,
                staff?.phone_number,
                staff?.mobile,
                staff?.contact_number,
                user?.phone,
                user?.phone_number,
                user?.mobile,
                profile?.phone,
                profile?.phone_number
            )
        ),
    };
};

function EditStaff() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const staffFromList = location.state?.staff || null;

    const [formData, setFormData] = useState(() =>
        staffFromList
            ? extractStaffData(staffFromList)
            : {
                  username: "",
                  email: "",
                  role: "",
                  phone: "",
              }
    );

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =========================================
    // FETCH STAFF DETAILS
    // =========================================

    useEffect(() => {
        let active = true;

        const fetchStaff = async () => {
            const token = getToken();

            if (!token) {
                setError("Login token not found. Please log in again.");
                setLoading(false);
                return;
            }

            if (!id) {
                setError("Staff ID is missing.");
                setLoading(false);
                return;
            }

            try {
                const response = await axios.get(
                    `${API_BASE}/staff/${id}/`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                console.log(
                    "STAFF DETAIL API RESPONSE:",
                    response.data
                );

                if (!active) return;

                const loadedData = extractStaffData(response.data);

                console.log(
                    "EXTRACTED STAFF DATA:",
                    loadedData
                );

                setFormData((previous) => ({
                    username: firstValue(
                        loadedData.username,
                        previous.username
                    ),
                    email: firstValue(
                        loadedData.email,
                        previous.email
                    ),
                    role: firstValue(
                        loadedData.role,
                        previous.role
                    ),
                    phone: firstValue(
                        loadedData.phone,
                        previous.phone
                    ),
                }));

            } catch (err) {
                console.error(
                    "Fetch Staff Error:",
                    err.response?.data || err
                );

                if (active) {
                    if (staffFromList) {
                        setError(
                            "Some details could not be refreshed from the server. Available staff list information is still shown."
                        );
                    } else {
                        const status = err.response?.status;

                        setError(
                            status === 401
                                ? "Session expired. Please log in again."
                                : status === 403
                                  ? "You do not have permission to view this staff."
                                  : status === 404
                                    ? "Staff record not found. Check the staff ID and API URL."
                                    : err.response?.data?.detail ||
                                      err.response?.data?.error ||
                                      "Failed to load staff details."
                        );
                    }
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchStaff();

        return () => {
            active = false;
        };
    }, [id, staffFromList]);

    // =========================================
    // HANDLE CHANGE
    // =========================================

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    // =========================================
    // UPDATE STAFF
    // =========================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const token = getToken();

        if (!token) {
            setError("Login token not found. Please log in again.");
            return;
        }

        if (!formData.username.trim()) {
            setError("Please enter username.");
            return;
        }

        if (!formData.email.trim()) {
            setError("Please enter email address.");
            return;
        }

        if (!formData.role) {
            setError("Please select staff role.");
            return;
        }

        if (!formData.phone.trim()) {
            setError("Please enter phone number.");
            return;
        }

        setSaving(true);

        try {
            const payload = {
                username: formData.username.trim(),
                email: formData.email.trim(),
                role: formData.role,
                phone: formData.phone.trim(),
            };

            const response = await axios.put(
                `${API_BASE}/staff/update/${id}/`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(
                "STAFF UPDATE RESPONSE:",
                response.data
            );

            setSuccess("Staff updated successfully.");

            window.setTimeout(() => {
                navigate("/staff-details");
            }, 700);

        } catch (err) {
            console.error(
                "Update Staff Error:",
                err.response?.data || err
            );

            const responseData = err.response?.data;

            let errorMessage =
                responseData?.detail ||
                responseData?.error ||
                "Staff update failed. Please try again.";

            if (
                responseData &&
                typeof responseData === "object" &&
                !responseData.detail &&
                !responseData.error
            ) {
                errorMessage = Object.entries(responseData)
                    .map(([field, messages]) => {
                        const text = Array.isArray(messages)
                            ? messages.join(", ")
                            : typeof messages === "string"
                              ? messages
                              : JSON.stringify(messages);

                        return `${field}: ${text}`;
                    })
                    .join(" | ");
            }

            setError(errorMessage);

        } finally {
            setSaving(false);
        }
    };

    // =========================================
    // LOADING
    // =========================================

    if (loading) {
        return (
            <main className="edit-container">
                <div className="edit-box edit-loading-box">
                    <span className="edit-loader" />
                    <h2>Loading Staff Details</h2>
                    <p>
                        Please wait while staff information is retrieved.
                    </p>
                </div>
            </main>
        );
    }

    // =========================================
    // EDIT STAFF PAGE
    // =========================================

    return (
        <main className="edit-container">
            <div className="edit-box">

                <Link
                    to="/staff-details"
                    className="back-btn"
                >
                    ← Back
                </Link>

                <div className="edit-heading">
                    <span className="edit-eyebrow">
                        MEDICARE / STAFF MANAGEMENT
                    </span>

                    <h2>Edit Staff</h2>

                    <p>
                        Update staff information and account details.
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div
                        className="edit-message edit-error"
                        role="alert"
                    >
                        <span className="edit-message-icon">!</span>
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            aria-label="Dismiss error"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Success */}
                {success && (
                    <div
                        className="edit-message edit-success"
                        role="status"
                    >
                        <span className="edit-message-icon">✓</span>
                        <p>{success}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="edit-form-section">
                        <span className="edit-section-label">
                            STAFF INFORMATION
                        </span>

                        <h3>Personal & Account Details</h3>

                        <p>
                            Edit the details associated with this staff account.
                        </p>
                    </div>

                    {/* Username */}
                    <div className="edit-field">
                        <label htmlFor="edit-username">
                            Username <span>*</span>
                        </label>

                        <input
                            id="edit-username"
                            type="text"
                            name="username"
                            placeholder="Enter username"
                            value={formData.username}
                            onChange={handleChange}
                            autoComplete="username"
                            required
                        />
                    </div>

                    {/* Email */}
                    <div className="edit-field">
                        <label htmlFor="edit-email">
                            Email Address <span>*</span>
                        </label>

                        <input
                            id="edit-email"
                            type="email"
                            name="email"
                            placeholder="Enter email address"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    {/* Role */}
                    <div className="edit-field">
                        <label htmlFor="edit-role">
                            Staff Role <span>*</span>
                        </label>

                        <select
                            id="edit-role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Role</option>

                            {formData.role &&
                                !roleOptions.some(
                                    (item) => item.value === formData.role
                                ) && (
                                    <option value={formData.role}>
                                        {formData.role}
                                    </option>
                                )}

                            {roleOptions.map((item) => (
                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Phone */}
                    <div className="edit-field">
                        <label htmlFor="edit-phone">
                            Phone Number <span>*</span>
                        </label>

                        <input
                            id="edit-phone"
                            type="tel"
                            name="phone"
                            placeholder="Enter phone number"
                            value={formData.phone}
                            onChange={handleChange}
                            autoComplete="tel"
                            required
                        />
                    </div>

                    {/* Buttons */}
                    <div className="edit-actions">

                        <button
                            type="button"
                            className="edit-cancel-btn"
                            onClick={() => navigate("/staff-details")}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="update-btn"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <span className="edit-button-loader" />
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <span aria-hidden="true">✓</span>
                                    Update Staff
                                </>
                            )}
                        </button>

                    </div>

                </form>

                <footer className="edit-footer">
                    <div className="edit-footer-brand">
                        <span>M</span>
                        <strong>Medicare</strong>
                    </div>

                    <p>Staff management</p>
                </footer>

            </div>
        </main>
    );
}

export default EditStaff;
