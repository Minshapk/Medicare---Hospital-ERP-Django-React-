
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import "./AddPrescription.css";

const API_BASE = "http://127.0.0.1:8000/api";

const createEmptyMedicine = () => ({
    medicine: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
});

const getToken = () =>
    localStorage.getItem("access") ||
    localStorage.getItem("access_token");

const getList = (responseData) => {
    if (Array.isArray(responseData)) return responseData;
    if (Array.isArray(responseData?.results)) return responseData.results;
    return [];
};

const getDoctorName = (doctor) =>
    doctor?.doctor_name ||
    doctor?.name ||
    doctor?.full_name ||
    doctor?.user?.first_name ||
    doctor?.username ||
    "";

const getMedicineName = (medicine) => {
    if (typeof medicine === "string") return medicine;
    return medicine?.name || medicine?.medicine_name || "";
};

const getLocalDate = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    return new Date(today.getTime() - offset * 60000)
        .toISOString()
        .split("T")[0];
};

function AddPrescription() {
    const location = useLocation();
    const navigate = useNavigate();

    const params = new URLSearchParams(location.search);

    // Accept values from both URL parameters and React Router state.
    const patientIdFromRoute =
        params.get("patient") ||
        location.state?.patientId ||
        "";

    const appointmentIdFromRoute =
        params.get("appointment") ||
        location.state?.appointmentId ||
        "";

    const patientNameFromRoute =
        location.state?.patientName || "";

    const [patient, setPatient] = useState(
        patientNameFromRoute
            ? { name: patientNameFromRoute }
            : null
    );

    const [patientId, setPatientId] = useState(
        String(patientIdFromRoute || "")
    );

    const [patients, setPatients] = useState([]);
    const [doctor, setDoctor] = useState(null);
    const [diagnosis, setDiagnosis] = useState("");
    const [prescriptionMedicines, setPrescriptionMedicines] =
        useState([createEmptyMedicine()]);
    const [medicines, setMedicines] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            setLoading(true);
            setError("");

            const token = getToken();

            if (!token) {
                if (active) {
                    setError("Login token not found. Please log in again.");
                    setLoading(false);
                }
                return;
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            };

            try {
                const [doctorResponse, patientResponse, medicineResponse] =
                    await Promise.all([
                        axios.get(
                            `${API_BASE}/my-doctor-profile/`,
                            config
                        ),
                        axios.get(
                            `${API_BASE}/patient-list/`,
                            config
                        ),
                        axios.get(
                            `${API_BASE}/medicine-list/`,
                            config
                        ),
                    ]);

                if (!active) return;

                const patientList = getList(patientResponse.data);
                const medicineList = getList(medicineResponse.data);

                setDoctor(doctorResponse.data);
                setPatients(patientList);
                setMedicines(medicineList);

                if (patientIdFromRoute) {
                    const selectedPatient = patientList.find(
                        (item) =>
                            String(item.id) ===
                            String(patientIdFromRoute)
                    );

                    if (selectedPatient) {
                        setPatient(selectedPatient);
                        setPatientId(String(selectedPatient.id));
                    } else if (patientNameFromRoute) {
                        setPatient({
                            id: patientIdFromRoute,
                            name: patientNameFromRoute,
                        });
                        setPatientId(String(patientIdFromRoute));
                    }
                }
            } catch (err) {
                console.error(
                    "Prescription Load Error:",
                    err.response?.data || err
                );

                if (active) {
                    const status = err.response?.status;

                    setError(
                        status === 401
                            ? "Session expired. Please log in again."
                            : err.response?.data?.detail ||
                              err.response?.data?.error ||
                              "Failed to load prescription data. Please try again."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, [patientIdFromRoute, patientNameFromRoute]);

    const handlePatientChange = (event) => {
        const id = event.target.value;
        setPatientId(id);

        const selected = patients.find(
            (item) => String(item.id) === String(id)
        );

        setPatient(selected || null);
        setError("");
        setSuccess("");
    };

    const handleAddMedicine = () => {
        setPrescriptionMedicines((previous) => [
            ...previous,
            createEmptyMedicine(),
        ]);
        setError("");
    };

    const handleRemoveMedicine = (index) => {
        setPrescriptionMedicines((previous) =>
            previous.filter((_, itemIndex) => itemIndex !== index)
        );
        setError("");
    };

    const handleMedicineChange = (index, field, value) => {
        setPrescriptionMedicines((previous) =>
            previous.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, [field]: value }
                    : item
            )
        );

        setError("");
        setSuccess("");
    };

    const handleSave = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        const token = getToken();

        if (!token) {
            setError("Login token not found. Please log in again.");
            return;
        }

        if (!patientId) {
            setError("Please select a patient.");
            return;
        }

        if (!appointmentIdFromRoute) {
            setError(
                "Appointment ID not found. Open Add Prescription from the relevant appointment."
            );
            return;
        }

        if (!diagnosis.trim()) {
            setError("Please enter the diagnosis or symptoms.");
            return;
        }

        if (prescriptionMedicines.length === 0) {
            setError("Please add at least one medicine.");
            return;
        }

        for (let index = 0; index < prescriptionMedicines.length; index++) {
            const item = prescriptionMedicines[index];

            if (!item.medicine) {
                setError(`Please select medicine ${index + 1}.`);
                return;
            }

            if (!item.dosage.trim()) {
                setError(`Please enter dosage for medicine ${index + 1}.`);
                return;
            }

            if (!item.frequency.trim()) {
                setError(`Please enter frequency for medicine ${index + 1}.`);
                return;
            }

            if (!item.duration.trim()) {
                setError(`Please enter duration for medicine ${index + 1}.`);
                return;
            }

            if (!item.instructions.trim()) {
                setError(
                    `Please enter instructions for medicine ${index + 1}.`
                );
                return;
            }
        }

        const medicineItems = prescriptionMedicines.map((item) => {
            const selectedMedicine = medicines.find(
                (medicineItem) =>
                    String(medicineItem.name) === String(item.medicine)
            );

            return {
                medicine: selectedMedicine?.id || null,
                dosage: item.dosage.trim(),
                frequency: item.frequency.trim(),
                duration: item.duration.trim(),
                instructions: item.instructions.trim(),
            };
        });

        if (medicineItems.some((item) => !item.medicine)) {
            setError("One or more selected medicines are invalid.");
            return;
        }

        // Keep the payload structure used by your existing backend.
        const firstMedicine = prescriptionMedicines[0];

        const payload = {
            patient: Number(patientId),
            diagnosis: diagnosis.trim(),
            medicine: firstMedicine.medicine,
            dosage: firstMedicine.dosage.trim(),
            frequency: firstMedicine.frequency.trim(),
            duration: firstMedicine.duration.trim(),
            instructions: firstMedicine.instructions.trim(),
            medicines: medicineItems,
        };

        setSaving(true);

        try {
            const prescriptionResponse = await axios.post(
                `${API_BASE}/prescription/`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            console.log(
                "PRESCRIPTION SUCCESS:",
                prescriptionResponse.data
            );

            try {
                const appointmentResponse = await axios.patch(
                    `${API_BASE}/appointment/update/${appointmentIdFromRoute}/`,
                    { status: "completed" },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    }
                );

                console.log(
                    "APPOINTMENT COMPLETED:",
                    appointmentResponse.data
                );
            } catch (appointmentError) {
                console.error(
                    "Appointment Update Error:",
                    appointmentError.response?.data || appointmentError
                );

                setError(
                    "Prescription was saved, but the appointment status could not be updated. Please check the appointment before trying again."
                );
                return;
            }

            setSuccess("Prescription saved and appointment completed.");

            window.setTimeout(() => {
                navigate("/doctor-consulted");
            }, 700);
        } catch (err) {
            console.error(
                "Prescription Save Error:",
                err.response?.data || err
            );

            const responseData = err.response?.data;

            let message =
                responseData?.detail ||
                responseData?.error ||
                "Failed to save prescription. Please check the entered details.";

            if (
                responseData &&
                typeof responseData === "object" &&
                !responseData.detail &&
                !responseData.error
            ) {
                message = Object.entries(responseData)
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

            setError(message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="add-prescription-page">
                <div className="prescription-container">
                    <div className="prescription-state-card">
                        <span className="prescription-loader" />
                        <h2>Loading prescription</h2>
                        <p>Please wait while we load the required details.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="add-prescription-page">
            <div className="prescription-container">
                {/* Page Header */}
                <header className="prescription-header">
                    <button
                        type="button"
                        className="prescription-back-btn"
                        onClick={() => navigate(-1)}
                    >
                        <span aria-hidden="true">←</span>
                        Back
                    </button>

                    <div className="prescription-heading">
                        <span className="prescription-eyebrow">
                            MEDICARE / CONSULTATION
                        </span>
                        <h1>Add Prescription</h1>
                        <p>
                            Record the diagnosis and prescribed medicines
                            for your patient.
                        </p>
                    </div>
                </header>

                {error && (
                    <div className="prescription-message prescription-message-error" role="alert">
                        <span className="prescription-message-icon">!</span>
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

                {success && (
                    <div className="prescription-message prescription-message-success" role="status">
                        <span className="prescription-message-icon">✓</span>
                        <p>{success}</p>
                    </div>
                )}

                <form onSubmit={handleSave}>
                    {/* Patient Information */}
                    <section className="prescription-panel">
                        <div className="prescription-panel-heading">
                            <div>
                                <span className="prescription-section-label">
                                    PATIENT INFORMATION
                                </span>
                                <h2>Patient Details</h2>
                                <p>Confirm the patient before prescribing.</p>
                            </div>

                            <span className="prescription-step">01</span>
                        </div>

                        <div className="prescription-patient-highlight">
                            <div className="prescription-patient-avatar">
                                {String(patient?.name || "P")
                                    .trim()
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div className="prescription-patient-highlight-info">
                                <span>Selected patient</span>
                                <strong>{patient?.name || "Select a patient"}</strong>
                                <small>
                                    Patient ID: {patient?.id || patientId || "—"}
                                </small>
                            </div>
                        </div>

                        <div className="prescription-form-grid">
                            <div className="prescription-field">
                                <label htmlFor="prescription-patient">
                                    Patient Name <span>*</span>
                                </label>

                                {patientIdFromRoute ? (
                                    <input
                                        id="prescription-patient"
                                        className="prescription-input"
                                        type="text"
                                        value={patient?.name || patientNameFromRoute || ""}
                                        readOnly
                                    />
                                ) : (
                                    <select
                                        id="prescription-patient"
                                        className="prescription-select"
                                        value={patientId}
                                        onChange={handlePatientChange}
                                        required
                                    >
                                        <option value="">Select patient</option>
                                        {patients.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                {item.name || `Patient ${item.id}`}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            <div className="prescription-field">
                                <label htmlFor="prescription-age">Age</label>
                                <input
                                    id="prescription-age"
                                    className="prescription-input"
                                    type="text"
                                    value={patient?.age ?? ""}
                                    placeholder="—"
                                    readOnly
                                />
                            </div>

                            <div className="prescription-field">
                                <label htmlFor="prescription-date">Date</label>
                                <input
                                    id="prescription-date"
                                    className="prescription-input"
                                    type="text"
                                    value={getLocalDate()}
                                    readOnly
                                />
                            </div>

                            <div className="prescription-field">
                                <label htmlFor="prescription-gender">Gender</label>
                                <input
                                    id="prescription-gender"
                                    className="prescription-input"
                                    type="text"
                                    value={patient?.gender || ""}
                                    placeholder="—"
                                    readOnly
                                />
                            </div>

                            <div className="prescription-field">
                                <label htmlFor="prescription-doctor">Doctor</label>
                                <input
                                    id="prescription-doctor"
                                    className="prescription-input"
                                    type="text"
                                    value={getDoctorName(doctor)}
                                    placeholder="Doctor profile"
                                    readOnly
                                />
                            </div>

                            <div className="prescription-field">
                                <label htmlFor="prescription-appointment">
                                    Appointment ID
                                </label>
                                <input
                                    id="prescription-appointment"
                                    className="prescription-input"
                                    type="text"
                                    value={appointmentIdFromRoute || ""}
                                    placeholder="Not available"
                                    readOnly
                                />
                            </div>
                        </div>
                    </section>

                    {/* Diagnosis */}
                    <section className="prescription-panel">
                        <div className="prescription-panel-heading">
                            <div>
                                <span className="prescription-section-label">
                                    CLINICAL NOTES
                                </span>
                                <h2>Diagnosis</h2>
                                <p>Enter the diagnosis or symptoms.</p>
                            </div>

                            <span className="prescription-step">02</span>
                        </div>

                        <div className="prescription-field">
                            <label htmlFor="prescription-diagnosis">
                                Diagnosis / Symptoms <span>*</span>
                            </label>
                            <textarea
                                id="prescription-diagnosis"
                                className="prescription-textarea prescription-diagnosis-input"
                                value={diagnosis}
                                onChange={(event) => setDiagnosis(event.target.value)}
                                placeholder="Enter diagnosis, symptoms or relevant clinical notes..."
                                rows={4}
                                required
                            />
                        </div>
                    </section>

                    {/* Medicines */}
                    <section className="prescription-panel">
                        <div className="prescription-panel-heading prescription-medicines-heading">
                            <div>
                                <span className="prescription-section-label">
                                    TREATMENT PLAN
                                </span>
                                <h2>Prescribed Medicines</h2>
                                <p>
                                    Add the medicine and its dosage,
                                    frequency and instructions.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="prescription-add-medicine-btn"
                                onClick={handleAddMedicine}
                            >
                                <span aria-hidden="true">+</span>
                                Add Medicine
                            </button>
                        </div>

                        <div className="prescription-medicine-list">
                            {prescriptionMedicines.map((item, index) => (
                                <article
                                    className="prescription-medicine-card"
                                    key={index}
                                >
                                    <div className="prescription-medicine-card-heading">
                                        <div className="prescription-medicine-number">
                                            {String(index + 1).padStart(2, "0")}
                                        </div>

                                        <div>
                                            <h3>Medicine {index + 1}</h3>
                                            <p>Medicine details and usage instructions</p>
                                        </div>

                                        {prescriptionMedicines.length > 1 && (
                                            <button
                                                type="button"
                                                className="prescription-remove-btn"
                                                onClick={() =>
                                                    handleRemoveMedicine(index)
                                                }
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>

                                    <div className="prescription-field">
                                        <label htmlFor={`medicine-${index}`}>
                                            Medicine <span>*</span>
                                        </label>

                                        <select
                                            id={`medicine-${index}`}
                                            className="prescription-select"
                                            value={item.medicine}
                                            onChange={(event) =>
                                                handleMedicineChange(
                                                    index,
                                                    "medicine",
                                                    event.target.value
                                                )
                                            }
                                            required
                                        >
                                            <option value="">
                                                Select a medicine
                                            </option>

                                            {medicines.map((medicineItem) => (
                                                <option
                                                    key={medicineItem.id}
                                                    value={medicineItem.name}
                                                >
                                                    {medicineItem.name ||
                                                        `Medicine ${medicineItem.id}`}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="prescription-medicine-fields">
                                        <div className="prescription-field">
                                            <label htmlFor={`dosage-${index}`}>
                                                Dosage <span>*</span>
                                            </label>
                                            <input
                                                id={`dosage-${index}`}
                                                type="text"
                                                className="prescription-input"
                                                value={item.dosage}
                                                onChange={(event) =>
                                                    handleMedicineChange(
                                                        index,
                                                        "dosage",
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="e.g. 1 tablet"
                                                required
                                            />
                                        </div>

                                        <div className="prescription-field">
                                            <label htmlFor={`frequency-${index}`}>
                                                Frequency <span>*</span>
                                            </label>
                                            <input
                                                id={`frequency-${index}`}
                                                type="text"
                                                className="prescription-input"
                                                value={item.frequency}
                                                onChange={(event) =>
                                                    handleMedicineChange(
                                                        index,
                                                        "frequency",
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="e.g. Twice daily"
                                                required
                                            />
                                        </div>

                                        <div className="prescription-field">
                                            <label htmlFor={`duration-${index}`}>
                                                Duration <span>*</span>
                                            </label>
                                            <input
                                                id={`duration-${index}`}
                                                type="text"
                                                className="prescription-input"
                                                value={item.duration}
                                                onChange={(event) =>
                                                    handleMedicineChange(
                                                        index,
                                                        "duration",
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="e.g. 5 days"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="prescription-field prescription-instructions-field">
                                        <label htmlFor={`instructions-${index}`}>
                                            Instructions <span>*</span>
                                        </label>
                                        <textarea
                                            id={`instructions-${index}`}
                                            className="prescription-textarea"
                                            value={item.instructions}
                                            onChange={(event) =>
                                                handleMedicineChange(
                                                    index,
                                                    "instructions",
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Enter instructions provided by the doctor..."
                                            rows={3}
                                            required
                                        />
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="prescription-medicines-footer">
                            <span>
                                {prescriptionMedicines.length}{" "}
                                {prescriptionMedicines.length === 1
                                    ? "medicine added"
                                    : "medicines added"}
                            </span>

                            <button
                                type="button"
                                className="prescription-add-another-btn"
                                onClick={handleAddMedicine}
                            >
                                + Add another medicine
                            </button>
                        </div>
                    </section>

                    {/* Form Actions */}
                    <div className="prescription-actions">
                        <button
                            type="button"
                            className="prescription-cancel-btn"
                            onClick={() => navigate(-1)}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="prescription-save-btn"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <span className="prescription-button-loader" />
                                    Saving Prescription...
                                </>
                            ) : (
                                <>
                                    <span aria-hidden="true">✓</span>
                                    Save Prescription
                                </>
                            )}
                        </button>
                    </div>
                </form>

                <footer className="prescription-footer">
                    <div className="prescription-footer-brand">
                        <span className="prescription-footer-mark">M</span>
                        <strong>Medicare</strong>
                    </div>

                    <p>Prescription management</p>
                </footer>
            </div>
        </div>
    );
}

export default AddPrescription;
