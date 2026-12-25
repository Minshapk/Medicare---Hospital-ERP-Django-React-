
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./EditAppointment.css";

function AdminEditAppointment() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [patient, setPatient] = useState("");
    const [doctor, setDoctor] = useState("");
    const [department, setDepartment] = useState("");
    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentTime, setAppointmentTime] = useState("");
    const [reason, setReason] = useState("");
    const [status, setStatus] = useState("pending");

    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Load appointment and dropdown lists
    useEffect(() => {
        let active = true;

        const loadData = async () => {
            const token = localStorage.getItem("access");

            if (!token) {
                alert("Session expired. Please login again.");
                navigate("/login");
                return;
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            };

            try {
                const results = await Promise.allSettled([
                    axios.get(
                        `http://127.0.0.1:8000/api/appointment/${id}/`,
                        config
                    ),
                    axios.get(
                        "http://127.0.0.1:8000/api/patient-list/",
                        config
                    ),
                    axios.get(
                        "http://127.0.0.1:8000/api/doctor-list/",
                        config
                    ),
                    axios.get(
                        "http://127.0.0.1:8000/api/department-list/",
                        config
                    ),
                ]);

                if (!active) return;

                const [
                    appointmentResult,
                    patientResult,
                    doctorResult,
                    departmentResult
                ] = results;

                if (appointmentResult.status === "fulfilled") {
                    const data = appointmentResult.value.data;

                    setPatient(data.patient?.id ?? data.patient ?? "");
                    setDoctor(data.doctor?.id ?? data.doctor ?? "");
                    setDepartment(
                        data.department?.id ?? data.department ?? ""
                    );

                    setAppointmentDate(data.appointment_date || "");
                    setAppointmentTime(data.appointment_time || "");
                    setReason(data.reason || "");
                    setStatus(data.status || "pending");
                } else {
                    console.error(
                        "Appointment Error:",
                        appointmentResult.reason?.response?.data ||
                            appointmentResult.reason
                    );

                    const errorStatus =
                        appointmentResult.reason?.response?.status;

                    if (errorStatus === 401) {
                        localStorage.removeItem("access");
                        localStorage.removeItem("refresh");

                        alert("Session expired. Please login again.");
                        navigate("/login");
                    } else {
                        alert("Unable to load appointment");
                        navigate("/admin-appointments");
                    }

                    return;
                }

                if (patientResult.status === "fulfilled") {
                    setPatients(
                        Array.isArray(patientResult.value.data)
                            ? patientResult.value.data
                            : []
                    );
                } else {
                    console.error(
                        "Patient Error:",
                        patientResult.reason?.response?.data ||
                            patientResult.reason
                    );
                }

                if (doctorResult.status === "fulfilled") {
                    setDoctors(
                        Array.isArray(doctorResult.value.data)
                            ? doctorResult.value.data
                            : []
                    );
                } else {
                    console.error(
                        "Doctor Error:",
                        doctorResult.reason?.response?.data ||
                            doctorResult.reason
                    );
                }

                if (departmentResult.status === "fulfilled") {
                    setDepartments(
                        Array.isArray(departmentResult.value.data)
                            ? departmentResult.value.data
                            : []
                    );
                } else {
                    console.error(
                        "Department Error:",
                        departmentResult.reason?.response?.data ||
                            departmentResult.reason
                    );
                }
            } catch (error) {
                console.error("Load Error:", error);

                if (active) {
                    alert("Unable to load appointment details.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, [id, navigate]);

    // Auto-fill department when doctor changes
    const handleDoctorChange = (e) => {
        const doctorId = e.target.value;

        setDoctor(doctorId);

        if (!doctorId) {
            setDepartment("");
            return;
        }

        const selectedDoctor = doctors.find(
            (d) => String(d.id) === String(doctorId)
        );

        if (selectedDoctor) {
            setDepartment(
                selectedDoctor.department?.id ??
                    selectedDoctor.department ??
                    ""
            );
        }
    };

    // Update appointment
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!patient) {
            alert("Please select patient");
            return;
        }

        if (!doctor) {
            alert("Please select doctor");
            return;
        }

        if (!appointmentDate) {
            alert("Please select appointment date");
            return;
        }

        if (!appointmentTime) {
            alert("Please select appointment time");
            return;
        }

        const token = localStorage.getItem("access");

        if (!token) {
            alert("Session expired. Please login again.");
            navigate("/login");
            return;
        }

        setSaving(true);

        try {
            const data = {
                patient,
                doctor,
                department,
                appointment_date: appointmentDate,
                appointment_time: appointmentTime,
                reason,
                status,
            };

            console.log("Update Data:", data);

            const response = await axios.put(
                `http://127.0.0.1:8000/api/appointment/update/${id}/`,
                data,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log("Updated:", response.data);

            alert("Appointment Updated Successfully");
            navigate("/admin-appointments");
        } catch (error) {
            console.error(
                "Update Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("refresh");

                alert("Session expired. Please login again.");
                navigate("/login");
            } else {
                alert(
                    JSON.stringify(
                        error.response?.data || "Update Failed",
                        null,
                        2
                    )
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="edit-appointment-page">
                <main className="edit-appointment-main">

                    <div className="edit-appointment-navigation">
                        <Link
                            to="/admin-dashboard"
                            className="edit-appointment-list-button"
                        >
                            <span>←</span>
                            Back to Dashboard
                        </Link>

                        <Link
                            to="/admin-appointments"
                            className="edit-appointment-list-button"
                        >
                            Back to Appointment List
                        </Link>
                    </div>

                    <div className="edit-appointment-state-card">
                        <div className="edit-appointment-spinner" />

                        <h2>Loading Appointment</h2>

                        <p>
                            Please wait while we load the appointment details.
                        </p>
                    </div>

                </main>
            </div>
        );
    }

    return (
        <div className="edit-appointment-page">
            <main className="edit-appointment-main">

                {/* NAVIGATION */}
                <div className="edit-appointment-navigation">
                    <Link
                        to="/admin-dashboard"
                        className="edit-appointment-list-button"
                    >
                        <span>←</span>
                        Back to Dashboard
                    </Link>

                    <Link
                        to="/admin-appointments"
                        className="edit-appointment-list-button"
                    >
                        Back to Appointment List
                    </Link>
                </div>

                {/* PAGE HEADER */}
                <div className="edit-appointment-page-header">
                    <div>
                        <span className="edit-appointment-eyebrow">
                            HOSPITAL ERP / APPOINTMENT MANAGEMENT
                        </span>

                        <h1>Edit Appointment</h1>

                        <p>
                            Update patient, doctor, schedule and appointment
                            information.
                        </p>
                    </div>

                    <div className="edit-appointment-record-badge">
                        <span />
                        Appointment ID: {id}
                    </div>
                </div>

                {/* FORM CARD */}
                <form
                    className="edit-appointment-box"
                    onSubmit={handleUpdate}
                >
                    <div className="edit-appointment-card-heading">
                        <div className="edit-appointment-card-icon">
                            ✎
                        </div>

                        <div>
                            <h2>Appointment Information</h2>

                            <p>
                                Modify the appointment details below and save
                                your changes.
                            </p>
                        </div>
                    </div>

                    {/* PATIENT AND DOCTOR */}
                    <section className="edit-appointment-section">
                        <div className="edit-appointment-section-heading">
                            <span>01</span>
                            <h3>Patient & Doctor Details</h3>
                        </div>

                        <div className="edit-appointment-form-grid">
                            <div className="edit-appointment-field">
                                <label htmlFor="edit-appointment-patient">
                                    Patient <span>*</span>
                                </label>

                                <select
                                    id="edit-appointment-patient"
                                    value={patient}
                                    onChange={(e) =>
                                        setPatient(e.target.value)
                                    }
                                    required
                                >
                                    <option value="">
                                        Select Patient
                                    </option>

                                    {patients.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="edit-appointment-field">
                                <label htmlFor="edit-appointment-doctor">
                                    Doctor <span>*</span>
                                </label>

                                <select
                                    id="edit-appointment-doctor"
                                    value={doctor}
                                    onChange={handleDoctorChange}
                                    required
                                >
                                    <option value="">
                                        Select Doctor
                                    </option>

                                    {doctors.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.doctor_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="edit-appointment-field edit-appointment-full">
                                <label htmlFor="edit-appointment-department">
                                    Department
                                </label>

                                <select
                                    id="edit-appointment-department"
                                    value={department}
                                    onChange={(e) =>
                                        setDepartment(e.target.value)
                                    }
                                >
                                    <option value="">
                                        Select Department
                                    </option>

                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>

                                <span className="edit-appointment-field-hint">
                                    Department is updated automatically when
                                    a doctor with an assigned department is
                                    selected.
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* DATE AND TIME */}
                    <section className="edit-appointment-section">
                        <div className="edit-appointment-section-heading">
                            <span>02</span>
                            <h3>Appointment Schedule</h3>
                        </div>

                        <div className="edit-appointment-form-grid">
                            <div className="edit-appointment-field">
                                <label htmlFor="edit-appointment-date">
                                    Appointment Date <span>*</span>
                                </label>

                                <input
                                    id="edit-appointment-date"
                                    type="date"
                                    value={appointmentDate}
                                    onChange={(e) =>
                                        setAppointmentDate(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="edit-appointment-field">
                                <label htmlFor="edit-appointment-time">
                                    Appointment Time <span>*</span>
                                </label>

                                <input
                                    id="edit-appointment-time"
                                    type="time"
                                    value={appointmentTime}
                                    onChange={(e) =>
                                        setAppointmentTime(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="edit-appointment-field edit-appointment-full">
                                <label htmlFor="edit-appointment-reason">
                                    Reason for Appointment
                                </label>

                                <textarea
                                    id="edit-appointment-reason"
                                    value={reason}
                                    onChange={(e) =>
                                        setReason(e.target.value)
                                    }
                                    rows="4"
                                    placeholder="Enter the reason for the appointment"
                                />
                            </div>
                        </div>
                    </section>

                    {/* STATUS */}
                    <section className="edit-appointment-section">
                        <div className="edit-appointment-section-heading">
                            <span>03</span>
                            <h3>Appointment Status</h3>
                        </div>

                        <div className="edit-appointment-form-grid">
                            <div className="edit-appointment-field edit-appointment-full">
                                <label htmlFor="edit-appointment-status">
                                    Status
                                </label>

                                <select
                                    id="edit-appointment-status"
                                    value={status}
                                    onChange={(e) =>
                                        setStatus(e.target.value)
                                    }
                                >
                                    <option value="pending">
                                        Pending
                                    </option>

                                    <option value="confirmed">
                                        Confirmed
                                    </option>

                                    <option value="completed">
                                        Completed
                                    </option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* FORM ACTIONS */}
                    <div className="edit-appointment-buttons">
                        <p className="edit-appointment-required-note">
                            <span>*</span> Required fields
                        </p>

                        <div className="edit-appointment-action-group">
                            <button
                                type="button"
                                className="edit-appointment-cancel-button"
                                onClick={() =>
                                    navigate("/admin-appointments")
                                }
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="edit-appointment-save-button"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <span className="edit-appointment-button-spinner" />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <span>✓</span>
                                        Update Appointment
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>

                <footer className="edit-appointment-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Appointment Management</span>
                </footer>

            </main>
        </div>
    );
}

export default AdminEditAppointment;
