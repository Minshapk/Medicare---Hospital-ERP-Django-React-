import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./AddAppointment.css";

function AdminAddAppointment() {
    const navigate = useNavigate();

    // Form state
    const [patient, setPatient] = useState("");
    const [doctor, setDoctor] = useState("");
    const [department, setDepartment] = useState("");
    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentTime, setAppointmentTime] = useState("");
    const [reason, setReason] = useState("");

    // Dropdown data
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [departments, setDepartments] = useState([]);

    // Save state
    const [loading, setLoading] = useState(false);

    // Load patients, doctors and departments
    useEffect(() => {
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

        axios
            .get("http://127.0.0.1:8000/api/patient-list/", config)
            .then((response) => {
                console.log("Patients:", response.data);
                setPatients(
                    Array.isArray(response.data) ? response.data : []
                );
            })
            .catch((error) => {
                console.log(
                    "Patient Error:",
                    error.response?.data || error
                );
            });

        axios
            .get("http://127.0.0.1:8000/api/doctor-list/", config)
            .then((response) => {
                console.log("Doctors:", response.data);
                setDoctors(
                    Array.isArray(response.data) ? response.data : []
                );
            })
            .catch((error) => {
                console.log(
                    "Doctor Error:",
                    error.response?.data || error
                );
            });

        axios
            .get("http://127.0.0.1:8000/api/department-list/", config)
            .then((response) => {
                console.log("Departments:", response.data);
                setDepartments(
                    Array.isArray(response.data) ? response.data : []
                );
            })
            .catch((error) => {
                console.log(
                    "Department Error:",
                    error.response?.data || error
                );
            });
    }, [navigate]);

    // Get doctor's department name
    const getDoctorDepartmentName = (doctorData) => {
        if (
            doctorData?.department &&
            typeof doctorData.department === "object"
        ) {
            return doctorData.department.name || "";
        }

        if (doctorData?.department_name) {
            return doctorData.department_name;
        }

        if (doctorData?.department) {
            const matchedDepartment = departments.find(
                (dept) =>
                    Number(dept.id) === Number(doctorData.department)
            );

            return matchedDepartment?.name || "";
        }

        return "";
    };

    // Get doctor display name
    const getDoctorDisplayName = (doctorData) => {
        const doctorName =
            doctorData?.name ||
            doctorData?.doctor_name ||
            doctorData?.user?.first_name ||
            doctorData?.user?.username ||
            `Doctor ${doctorData?.id || ""}`;

        const departmentName =
            getDoctorDepartmentName(doctorData);

        return departmentName
            ? `${doctorName} (${departmentName})`
            : doctorName;
    };

    // Automatically select the doctor's department
    const handleDoctorChange = (e) => {
        const selectedDoctorId = e.target.value;

        setDoctor(selectedDoctorId);

        if (selectedDoctorId) {
            const selectedDoctor = doctors.find(
                (item) =>
                    Number(item.id) === Number(selectedDoctorId)
            );

            if (selectedDoctor) {
                let departmentId = "";

                if (
                    selectedDoctor.department &&
                    typeof selectedDoctor.department === "object"
                ) {
                    departmentId =
                        selectedDoctor.department.id || "";
                } else if (selectedDoctor.department) {
                    departmentId = selectedDoctor.department;
                } else if (selectedDoctor.department_id) {
                    departmentId = selectedDoctor.department_id;
                }

                if (departmentId) {
                    setDepartment(String(departmentId));
                }
            }
        }
    };

    // Save appointment
    const handleSave = async (e) => {
        e.preventDefault();

        if (!patient) {
            alert("Please select patient");
            return;
        }

        if (!doctor) {
            alert("Please select doctor");
            return;
        }

        if (!department) {
            alert("Please select department");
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

        if (!reason.trim()) {
            alert("Please enter reason");
            return;
        }

        const token = localStorage.getItem("access");

        if (!token) {
            alert("Session expired. Please login again.");
            navigate("/login");
            return;
        }

        setLoading(true);

        try {
            const data = {
                patient: patient,
                doctor: doctor,
                department: department,
                appointment_date: appointmentDate,
                appointment_time: appointmentTime,
                reason: reason.trim(),
            };

            console.log("Appointment Data:", data);

            const response = await axios.post(
                "http://127.0.0.1:8000/api/appointment/",
                data,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log("Appointment Saved:", response.data);

            alert("Appointment Request Sent Successfully");

            setPatient("");
            setDoctor("");
            setDepartment("");
            setAppointmentDate("");
            setAppointmentTime("");
            setReason("");

            navigate("/admin-appointments");
        } catch (error) {
            console.log(
                "Appointment Error:",
                error.response?.data || error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("access");

                alert("Session expired. Please login again.");
                navigate("/login");
            } else {
                const errorData = error.response?.data;

                if (errorData) {
                    alert(JSON.stringify(errorData, null, 2));
                } else {
                    alert("Appointment Request Failed");
                }
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-appointment-page">
            <main className="add-appointment-main">

                {/* TOP NAVIGATION */}
                <div className="add-appointment-navigation">
                    <Link
                        to="/admin-dashboard"
                        className="add-appointment-dashboard-button"
                    >
                        <span>←</span>
                        Back to Dashboard
                    </Link>

                    <Link
                        to="/admin-appointments"
                        className="add-appointment-list-button"
                    >
                        Back to Appointment List
                        <span>→</span>
                    </Link>
                </div>

                {/* PAGE HEADER */}
                <div className="add-appointment-page-header">
                    <div>
                        <span className="add-appointment-eyebrow">
                            HOSPITAL ERP / APPOINTMENT MANAGEMENT
                        </span>

                        <h1>New Appointment</h1>

                        <p>
                            Schedule an appointment for a patient
                            by entering the details below.
                        </p>
                    </div>

                    <div className="add-appointment-status-badge">
                        <span />
                        New Appointment Request
                    </div>
                </div>

                {/* FORM CARD */}
                <div className="add-appointment-box">

                    <div className="add-appointment-card-heading">
                        <div className="add-appointment-card-icon">
                            +
                        </div>

                        <div>
                            <h2>Appointment Information</h2>
                            <p>
                                Complete all required fields to create
                                an appointment.
                            </p>
                        </div>
                    </div>

                    <form
                        className="add-appointment-form"
                        onSubmit={handleSave}
                    >

                        {/* PATIENT AND DOCTOR */}
                        <section className="add-appointment-section">
                            <div className="add-appointment-section-heading">
                                <span>01</span>
                                <h3>Patient & Doctor Details</h3>
                            </div>

                            <div className="add-appointment-form-grid">
                                <div className="add-appointment-field">
                                    <label htmlFor="appointment-patient">
                                        Patient <span>*</span>
                                    </label>

                                    <select
                                        id="appointment-patient"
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
                                            <option
                                                key={p.id}
                                                value={p.id}
                                            >
                                                {p.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="add-appointment-field">
                                    <label htmlFor="appointment-doctor">
                                        Doctor <span>*</span>
                                    </label>

                                    <select
                                        id="appointment-doctor"
                                        value={doctor}
                                        onChange={handleDoctorChange}
                                        required
                                    >
                                        <option value="">
                                            Select Doctor
                                        </option>

                                        {doctors.map((d) => (
                                            <option
                                                key={d.id}
                                                value={d.id}
                                            >
                                                {getDoctorDisplayName(d)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="add-appointment-field add-appointment-full">
                                    <label htmlFor="appointment-department">
                                        Department <span>*</span>
                                    </label>

                                    <select
                                        id="appointment-department"
                                        value={department}
                                        onChange={(e) =>
                                            setDepartment(e.target.value)
                                        }
                                        required
                                    >
                                        <option value="">
                                            Select Department
                                        </option>

                                        {departments.map((d) => (
                                            <option
                                                key={d.id}
                                                value={d.id}
                                            >
                                                {d.name}
                                            </option>
                                        ))}
                                    </select>

                                    <span className="add-appointment-field-hint">
                                        Selecting a doctor automatically
                                        selects their department when available.
                                    </span>
                                </div>
                            </div>
                        </section>

                        {/* APPOINTMENT SCHEDULE */}
                        <section className="add-appointment-section">
                            <div className="add-appointment-section-heading">
                                <span>02</span>
                                <h3>Appointment Schedule</h3>
                            </div>

                            <div className="add-appointment-form-grid">
                                <div className="add-appointment-field">
                                    <label htmlFor="appointment-date">
                                        Appointment Date <span>*</span>
                                    </label>

                                    <input
                                        id="appointment-date"
                                        type="date"
                                        value={appointmentDate}
                                        onChange={(e) =>
                                            setAppointmentDate(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="add-appointment-field">
                                    <label htmlFor="appointment-time">
                                        Appointment Time <span>*</span>
                                    </label>

                                    <input
                                        id="appointment-time"
                                        type="time"
                                        value={appointmentTime}
                                        onChange={(e) =>
                                            setAppointmentTime(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="add-appointment-field add-appointment-full">
                                    <label htmlFor="appointment-reason">
                                        Reason for Visit <span>*</span>
                                    </label>

                                    <textarea
                                        id="appointment-reason"
                                        placeholder="Enter reason for visit"
                                        value={reason}
                                        onChange={(e) =>
                                            setReason(e.target.value)
                                        }
                                        rows="4"
                                        required
                                    />
                                </div>
                            </div>
                        </section>

                        {/* FORM ACTIONS */}
                        <div className="add-appointment-buttons">
                            <p className="add-appointment-required-note">
                                <span>*</span> Required fields
                            </p>

                            <div className="add-appointment-action-group">
                                <button
                                    type="button"
                                    className="add-appointment-cancel-button"
                                    onClick={() =>
                                        navigate("/admin-appointments")
                                    }
                                    disabled={loading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="add-appointment-save-button"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="add-appointment-button-spinner" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <span>✓</span>
                                            Send Request
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* FOOTER */}
                <footer className="add-appointment-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Appointment Management</span>
                </footer>

            </main>
        </div>
    );
}

export default AdminAddAppointment;