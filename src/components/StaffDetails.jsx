
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./StaffDetails.css";

function StaffDetails() {
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        fetchStaff();
    }, []);

    const fetchStaff = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("access");

            const response = await axios.get(
                "http://127.0.0.1:8000/api/staff-list/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = response.data;

            setStaff(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data.results)
                    ? data.results
                    : []
            );
        } catch (err) {
            console.error(err);
            setError("Unable to load staff details. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const editStaff = (id) => {
        navigate(`/edit-staff/${id}`);
    };

    const deleteStaff = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this staff?"
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("access");

            await axios.delete(
                `http://127.0.0.1:8000/api/staff/delete/${id}/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setStaff((prev) => prev.filter((user) => user.id !== id));

            window.alert("Staff Deleted Successfully");
        } catch (err) {
            console.error(err);
            window.alert(
                err.response?.data?.detail || "Delete Failed"
            );
        }
    };

    return (
        <div className="staff-page">
            <div className="staff-container">

                <header className="staff-topbar">
                    <div>
                        <p className="staff-eyebrow">
                            USER MANAGEMENT
                        </p>

                        <h1>Staff Details</h1>

                        <p className="staff-subtitle">
                            View and manage your hospital staff members.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="staff-back-btn"
                        onClick={() => navigate("/admin-dashboard")}
                    >
                        ← Dashboard
                    </button>
                </header>

                <section className="staff-card">
                    <div className="staff-card-header">
                        <div>
                            <h2>All Staff Members</h2>
                            <p>Manage staff information and accounts.</p>
                        </div>

                        <span className="staff-count">
                            {staff.length} Staff
                        </span>
                    </div>

                    {loading ? (
                        <div className="staff-state">
                            <span className="staff-loader"></span>
                            <p>Loading staff details...</p>
                        </div>
                    ) : error ? (
                        <div className="staff-state staff-error">
                            <p>{error}</p>

                            <button
                                type="button"
                                className="staff-retry-btn"
                                onClick={fetchStaff}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : staff.length === 0 ? (
                        <div className="staff-state">
                            <div className="staff-empty-icon">♧</div>
                            <h3>No staff members found</h3>
                            <p>
                                Staff members will appear here when available.
                            </p>
                        </div>
                    ) : (
                        <div className="staff-table-wrapper">
                            <table className="staff-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Role</th>
                                        <th>Username</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {staff.map((user) => (
                                        <tr key={user.id}>
                                            <td>
                                                <span className="staff-id">
                                                    #{user.id}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="staff-name">
                                                    <span className="staff-avatar">
                                                        {(
                                                            user.name ||
                                                            user.username ||
                                                            "S"
                                                        )
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </span>

                                                    <span>
                                                        {user.name || "—"}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="staff-role">
                                                    {user.role || "—"}
                                                </span>
                                            </td>

                                            <td>
                                                {user.username || "—"}
                                            </td>

                                            <td>
                                                <div className="staff-actions">
                                                    <button
                                                        type="button"
                                                        className="staff-edit-btn"
                                                        onClick={() =>
                                                            editStaff(user.id)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="staff-delete-btn"
                                                        onClick={() =>
                                                            deleteStaff(user.id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && !error && staff.length > 0 && (
                        <div className="staff-card-footer">
                            Showing {staff.length} staff member
                            {staff.length !== 1 ? "s" : ""}
                        </div>
                    )}
                </section>

                <footer className="staff-footer">
                    Hospital ERP · Staff Management
                </footer>

            </div>
        </div>
    );
}

export default StaffDetails;
