import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./Billing.css";

function Billing() {
    const navigate = useNavigate();

    const [patients, setPatients] = useState([]);
    const [medicines, setMedicines] = useState([]);

    const [patientSearch, setPatientSearch] = useState("");
    const [medicineSearch, setMedicineSearch] = useState("");

    const [selectedPatient, setSelectedPatient] = useState(null);
    const [prescription, setPrescription] = useState(null);
    const [prescriptionMedicines, setPrescriptionMedicines] = useState([]);
    const [billItems, setBillItems] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadingPatient, setLoadingPatient] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [createdBillId, setCreatedBillId] = useState(null);
    const [createdBillTotal, setCreatedBillTotal] = useState(0);

    const [addMedicine, setAddMedicine] = useState(null);
    const [addQuantity, setAddQuantity] = useState(1);

    // Authentication
    const getToken = () =>
        localStorage.getItem("access") ||
        localStorage.getItem("access_token");

    const getHeaders = () => ({
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
    });

    // Load patients and medicines
    useEffect(() => {
        let active = true;

        const loadData = async () => {
            const token = getToken();

            if (!token) {
                if (active) {
                    setError("Login token not found. Please login again.");
                    setLoading(false);
                }
                return;
            }

            try {
                const [patientResponse, medicineResponse] =
                    await Promise.all([
                        axios.get(
                            "http://127.0.0.1:8000/api/patient-list/",
                            { headers: getHeaders() }
                        ),
                        axios.get(
                            "http://127.0.0.1:8000/api/medicine-list/",
                            { headers: getHeaders() }
                        ),
                    ]);

                if (!active) return;

                setPatients(
                    Array.isArray(patientResponse.data)
                        ? patientResponse.data
                        : []
                );

                setMedicines(
                    Array.isArray(medicineResponse.data)
                        ? medicineResponse.data
                        : []
                );

                setError("");
            } catch (err) {
                console.error(
                    "Billing Load Error:",
                    err.response?.data || err
                );

                if (!active) return;

                if (err.response?.status === 401) {
                    setError("Session expired. Please login again.");
                } else if (err.response?.status === 403) {
                    setError(
                        "You do not have permission to access billing."
                    );
                } else {
                    setError(
                        err.response?.data?.detail ||
                        err.response?.data?.error ||
                        "Failed to load billing data."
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
    }, []);

    // Patient search
    const filteredPatients = useMemo(() => {
        const keyword = patientSearch.trim().toLowerCase();

        if (!keyword || selectedPatient) return [];

        return patients.filter((patient) => {
            const name = String(
                patient?.name ||
                patient?.patient_name ||
                patient?.user?.username ||
                ""
            ).toLowerCase();

            const phone = String(
                patient?.phone ||
                patient?.patient_phone ||
                patient?.user?.phone ||
                ""
            ).toLowerCase();

            const patientId = String(patient?.id || "").toLowerCase();

            return (
                name.includes(keyword) ||
                phone.includes(keyword) ||
                patientId.includes(keyword)
            );
        });
    }, [patients, patientSearch, selectedPatient]);

    // Medicine search
    const filteredMedicines = useMemo(() => {
        const keyword = medicineSearch.trim().toLowerCase();

        if (!keyword || addMedicine) return [];

        return medicines.filter((medicine) =>
            String(medicine?.name || "")
                .toLowerCase()
                .includes(keyword)
        );
    }, [medicines, medicineSearch, addMedicine]);

    // Select patient and load prescription
    const handleSelectPatient = async (patient) => {
        setSelectedPatient(patient);

        setPatientSearch(
            patient?.name ||
            patient?.patient_name ||
            patient?.user?.username ||
            ""
        );

        setPrescription(null);
        setPrescriptionMedicines([]);
        setBillItems([]);
        setMedicineSearch("");
        setAddMedicine(null);
        setAddQuantity(1);
        setError("");
        setShowSuccessModal(false);
        setCreatedBillId(null);
        setLoadingPatient(true);

        try {
            const token = getToken();

            if (!token) {
                setError("Login token not found.");
                return;
            }

            const response = await axios.get(
                `http://127.0.0.1:8000/api/billing/patient/${patient.id}/`,
                {
                    headers: getHeaders(),
                }
            );

            console.log("BILLING PATIENT RESPONSE:", response.data);

            const prescriptionData =
                response.data?.prescription || null;

            setPrescription(prescriptionData);

            const responseMedicines = Array.isArray(
                response.data?.medicines
            )
                ? response.data.medicines
                : [];

            const formattedMedicines = responseMedicines.map(
                (item, index) => ({
                    id:
                        item.id ??
                        `prescription-${item.medicine_id}-${index}`,
                    medicine: item.medicine_id,
                    productName: item.name || "Medicine",
                    dosage: item.dosage || "",
                    frequency: item.frequency || "",
                    duration: item.duration || "",
                    instructions: item.instructions || "",
                    quantity: 1,
                    unitPrice: Number(item.price || 0),
                    stock: Number(item.stock || 0),
                })
            );

            setPrescriptionMedicines(formattedMedicines);
            setBillItems(formattedMedicines);

            if (!prescriptionData) {
                setError("No prescription found for this patient.");
            } else if (formattedMedicines.length === 0) {
                setError(
                    "Prescription found, but no prescribed medicines found."
                );
            }
        } catch (err) {
            console.error(
                "Patient Billing Error:",
                err.response?.data || err
            );

            if (err.response?.status === 401) {
                setError(
                    "Authentication failed. Please login again."
                );
            } else if (err.response?.status === 403) {
                setError(
                    "You do not have permission to access this patient's billing."
                );
            } else {
                setError(
                    err.response?.data?.detail ||
                    err.response?.data?.error ||
                    "Failed to load patient prescription."
                );
            }
        } finally {
            setLoadingPatient(false);
        }
    };

    // Change patient
    const handleChangePatient = () => {
        setSelectedPatient(null);
        setPatientSearch("");
        setPrescription(null);
        setPrescriptionMedicines([]);
        setBillItems([]);
        setMedicineSearch("");
        setAddMedicine(null);
        setAddQuantity(1);
        setError("");
        setShowSuccessModal(false);
        setCreatedBillId(null);
    };

    // Select a medicine to add manually
    const handleSelectMedicine = (medicine) => {
        setAddMedicine(medicine);
        setMedicineSearch(medicine.name);
        setError("");
    };

    // Add manual medicine to bill
    const handleAddMedicine = () => {
        if (!addMedicine) {
            setError("Please select a medicine.");
            return;
        }

        const quantity = Number(addQuantity);

        if (!Number.isFinite(quantity) || quantity < 1) {
            setError("Quantity must be at least 1.");
            return;
        }

        if (!Number.isInteger(quantity)) {
            setError("Quantity must be a whole number.");
            return;
        }

        const stock = Number(addMedicine.stock || 0);

        if (quantity > stock) {
            setError(
                `Only ${stock} unit(s) of ${addMedicine.name} available.`
            );
            return;
        }

        const alreadyExists = billItems.some(
            (item) =>
                Number(item.medicine) === Number(addMedicine.id)
        );

        if (alreadyExists) {
            setError("This medicine is already added.");
            return;
        }

        setBillItems((prev) => [
            ...prev,
            {
                id: `manual-${addMedicine.id}-${Date.now()}`,
                medicine: addMedicine.id,
                productName: addMedicine.name,
                quantity,
                unitPrice: Number(addMedicine.price || 0),
                stock,
                dosage: "",
                frequency: "",
                duration: "",
                instructions: "",
                isManual: true,
            },
        ]);

        setMedicineSearch("");
        setAddMedicine(null);
        setAddQuantity(1);
        setError("");
    };

    // Update item quantity
    const handleQuantityChange = (itemId, value) => {
        if (value === "") {
            setBillItems((prev) =>
                prev.map((item) =>
                    item.id === itemId
                        ? { ...item, quantity: "" }
                        : item
                )
            );
            return;
        }

        const quantity = parseInt(value, 10);

        if (!Number.isFinite(quantity) || quantity < 1) return;

        setBillItems((prev) =>
            prev.map((item) =>
                item.id === itemId
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    // Remove medicine from bill
    const handleRemoveItem = (itemId) => {
        setBillItems((prev) =>
            prev.filter((item) => item.id !== itemId)
        );
    };

    // Calculate item amount
    const getItemTotal = (item) =>
        Number(item.quantity || 0) * Number(item.unitPrice || 0);

    // Medicine subtotal
    const medicineTotal = useMemo(
        () =>
            billItems.reduce(
                (total, item) => total + getItemTotal(item),
                0
            ),
        [billItems]
    );

    // Consultation fee
    const doctorFee = Number(
        prescription?.consultation_fee || 0
    );

    // Grand total
    const grandTotal = doctorFee + medicineTotal;

    // Create bill
    const handleSubmit = async () => {
        setError("");

        const token = getToken();

        if (!token) {
            setError("Login token not found.");
            return;
        }

        if (!selectedPatient) {
            setError("Please select a patient.");
            return;
        }

        if (billItems.length === 0) {
            setError("Please add at least one medicine.");
            return;
        }

        for (const item of billItems) {
            const quantity = Number(item.quantity);
            const stock = Number(item.stock || 0);

            if (
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                setError(
                    `Please enter a valid quantity for ${item.productName}.`
                );
                return;
            }

            if (quantity > stock) {
                setError(
                    `Only ${stock} unit(s) of ${item.productName} available.`
                );
                return;
            }
        }

        const data = {
            patient: selectedPatient.id,
            items: billItems.map((item) => ({
                medicine: item.medicine,
                quantity: Number(item.quantity),
            })),
        };

        setSaving(true);

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/billing/",
                data,
                {
                    headers: getHeaders(),
                }
            );

            console.log("BILL CREATED:", response.data);

            const total = Number(
                response.data?.total_amount ?? grandTotal
            );

            setCreatedBillId(response.data?.id ?? null);
            setCreatedBillTotal(total);
            setShowSuccessModal(true);

            setBillItems([]);
            setMedicineSearch("");
            setAddMedicine(null);
            setAddQuantity(1);
        } catch (err) {
            console.error(
                "Billing Submit Error:",
                err.response?.data || err
            );

            if (err.response?.status === 401) {
                setError(
                    "Authentication failed. Please login again."
                );
            } else if (err.response?.status === 403) {
                setError(
                    "You do not have permission to create this bill."
                );
            } else {
                const responseData = err.response?.data;
                const backendError =
                    responseData?.detail ||
                    responseData?.error ||
                    responseData?.stock ||
                    responseData?.items ||
                    responseData?.quantity;

                setError(
                    typeof backendError === "string"
                        ? backendError
                        : responseData
                        ? JSON.stringify(responseData)
                        : "Failed to create bill."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // Initial loading
    if (loading) {
        return (
            <div className="billing-page">
                <main className="billing-main billing-main-loading">
                    <div className="billing-navigation">
                        <Link
                            to="/reception-dashboard"
                            className="billing-dashboard-button"
                        >
                            ← Back to Dashboard
                        </Link>
                        <Link
                            to="/billing-list"
                            className="billing-list-button"
                        >
                            Back to Billing List →
                        </Link>
                    </div>

                    <div className="billing-loading">
                        <span className="billing-loading-spinner" />
                        <h2>Loading Billing</h2>
                        <p>Preparing patient and medicine information.</p>
                    </div>
                </main>
            </div>
        );
    }

    const patientName =
        selectedPatient?.name ||
        selectedPatient?.patient_name ||
        selectedPatient?.user?.username ||
        "";

    const patientPhone =
        selectedPatient?.phone ||
        selectedPatient?.patient_phone ||
        selectedPatient?.user?.phone ||
        "-";

    const prescriptionDoctor =
        typeof prescription?.doctor === "object"
            ? prescription?.doctor?.doctor_name ||
              prescription?.doctor?.name ||
              ""
            : prescription?.doctor || "";

    return (
        <div className="billing-page">
            <main className="billing-main">
                {/* NAVIGATION */}
                <div className="billing-navigation">
                    <Link
                        to="/reception-dashboard"
                        className="billing-dashboard-button"
                    >
                        <span>←</span>
                        Back to Dashboard
                    </Link>

                    <Link
                        to="/billing-list"
                        className="billing-list-button"
                    >
                        Back to Billing List
                        <span>→</span>
                    </Link>
                </div>

                {/* PAGE HEADER */}
                <div className="billing-page-header">
                    <div>
                        <span className="billing-eyebrow">
                            HOSPITAL ERP / BILLING MANAGEMENT
                        </span>
                        <h1>Create Patient Bill</h1>
                        <p>
                            Select a patient, review prescription medicines
                            and prepare the bill.
                        </p>
                    </div>

                    <div className="billing-page-badge">
                        <span />
                        New Bill
                    </div>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="billing-error" role="alert">
                        <span className="billing-error-icon">!</span>
                        <p>{error}</p>
                        <button
                            type="button"
                            className="billing-error-close"
                            onClick={() => setError("")}
                            aria-label="Dismiss error"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* PATIENT SEARCH */}
                <section className="billing-card billing-patient-search-card">
                    <div className="billing-section-heading">
                        <span className="billing-section-number">01</span>
                        <div>
                            <h2>Select Patient</h2>
                            <p>
                                Search by patient name, phone number or ID.
                            </p>
                        </div>
                    </div>

                    <div className="billing-search-area">
                        <div className="search-field">
                            <span className="billing-search-icon">⌕</span>
                            <input
                                type="text"
                                placeholder="Search patients..."
                                value={patientSearch}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setPatientSearch(value);
                                    setError("");

                                    if (selectedPatient) {
                                        setSelectedPatient(null);
                                        setPrescription(null);
                                        setPrescriptionMedicines([]);
                                        setBillItems([]);
                                        setMedicineSearch("");
                                        setAddMedicine(null);
                                        setShowSuccessModal(false);
                                    }
                                }}
                                autoComplete="off"
                            />

                            {patientSearch && (
                                <button
                                    type="button"
                                    className="billing-search-clear"
                                    onClick={() => {
                                        setPatientSearch("");
                                        if (selectedPatient) {
                                            handleChangePatient();
                                        }
                                    }}
                                    aria-label="Clear patient search"
                                >
                                    ×
                                </button>
                            )}

                            {patientSearch && !selectedPatient && (
                                <div className="patient-dropdown">
                                    {filteredPatients.length === 0 ? (
                                        <div className="dropdown-empty">
                                            No patients found
                                        </div>
                                    ) : (
                                        filteredPatients.map((patient) => (
                                            <button
                                                key={patient.id}
                                                type="button"
                                                onClick={() =>
                                                    handleSelectPatient(patient)
                                                }
                                            >
                                                <span className="billing-dropdown-avatar">
                                                    {String(
                                                        patient.name ||
                                                        patient.patient_name ||
                                                        patient.user?.username ||
                                                        "P"
                                                    )
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </span>
                                                <span className="billing-dropdown-info">
                                                    <strong>
                                                        {patient.name ||
                                                            patient.patient_name ||
                                                            patient.user?.username ||
                                                            `Patient ${patient.id}`}
                                                    </strong>
                                                    <small>
                                                        ID: {patient.id}
                                                        {" · "}
                                                        {patient.phone ||
                                                            patient.patient_phone ||
                                                            patient.user?.phone ||
                                                            "-"}
                                                    </small>
                                                </span>
                                                <span className="billing-dropdown-arrow">
                                                    →
                                                </span>
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {selectedPatient && (
                        <div className="billing-selected-patient">
                            <div className="billing-patient-avatar">
                                {String(patientName || "P")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div className="billing-selected-patient-info">
                                <span>SELECTED PATIENT</span>
                                <h3>{patientName}</h3>
                                <p>
                                    Patient ID: {selectedPatient.id}
                                    {" · "}
                                    {patientPhone}
                                </p>
                            </div>

                            <span className="billing-selected-check">✓</span>
                        </div>
                    )}
                </section>

                {/* PATIENT AND PRESCRIPTION */}
                {selectedPatient && (
                    <>
                        <section className="billing-card billing-patient-details-card">
                            <div className="billing-section-heading">
                                <span className="billing-section-number">
                                    02
                                </span>
                                <div>
                                    <h2>Patient & Prescription Details</h2>
                                    <p>
                                        Review patient details and prescribed
                                        medicines.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="billing-change-patient-button"
                                    onClick={handleChangePatient}
                                >
                                    Change Patient
                                </button>
                            </div>

                            <div className="patient-form">
                                <div className="billing-detail-item">
                                    <span>Patient Name</span>
                                    <strong>{patientName || "-"}</strong>
                                </div>

                                <div className="billing-detail-item">
                                    <span>Age</span>
                                    <strong>
                                        {selectedPatient.age ?? "-"}
                                    </strong>
                                </div>

                                <div className="billing-detail-item">
                                    <span>Gender</span>
                                    <strong>
                                        {selectedPatient.gender || "-"}
                                    </strong>
                                </div>

                                <div className="billing-detail-item">
                                    <span>Doctor</span>
                                    <strong>{prescriptionDoctor || "-"}</strong>
                                </div>
                            </div>

                            <div className="prescription-details-section">
                                <div className="prescription-details-header">
                                    <h3>Prescription Details</h3>
                                    {prescription && (
                                        <span className="billing-prescription-badge">
                                            Prescription Available
                                        </span>
                                    )}
                                </div>

                                {loadingPatient ? (
                                    <div className="prescription-empty">
                                        <span className="billing-small-spinner" />
                                        Loading prescription...
                                    </div>
                                ) : !prescription ? (
                                    <div className="prescription-empty">
                                        No prescription found. You can still
                                        search for and add medicines manually.
                                    </div>
                                ) : prescriptionMedicines.length === 0 ? (
                                    <div className="prescription-empty">
                                        Prescription found, but no prescribed
                                        medicines were returned.
                                    </div>
                                ) : (
                                    <div className="prescription-details-list">
                                        {prescriptionMedicines.map(
                                            (item, index) => (
                                                <div
                                                    key={item.id}
                                                    className="prescription-detail-card"
                                                >
                                                    <div className="prescription-number">
                                                        Medicine {index + 1}
                                                    </div>

                                                    <div className="prescription-detail-grid">
                                                        <div className="prescription-detail-item">
                                                            <span>Medicine</span>
                                                            <strong>
                                                                {item.productName ||
                                                                    "-"}
                                                            </strong>
                                                        </div>

                                                        <div className="prescription-detail-item">
                                                            <span>Dosage</span>
                                                            <strong>
                                                                {item.dosage ||
                                                                    "-"}
                                                            </strong>
                                                        </div>

                                                        <div className="prescription-detail-item">
                                                            <span>Frequency</span>
                                                            <strong>
                                                                {item.frequency ||
                                                                    "-"}
                                                            </strong>
                                                        </div>

                                                        <div className="prescription-detail-item">
                                                            <span>Duration</span>
                                                            <strong>
                                                                {item.duration ||
                                                                    "-"}
                                                            </strong>
                                                        </div>

                                                        <div className="prescription-detail-item full-width">
                                                            <span>
                                                                Instructions
                                                            </span>
                                                            <strong>
                                                                {item.instructions ||
                                                                    "-"}
                                                            </strong>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* ADD MEDICINE */}
                        {!showSuccessModal && (
                            <section className="billing-card billing-add-medicine-card">
                                <div className="billing-section-heading">
                                    <span className="billing-section-number">
                                        03
                                    </span>
                                    <div>
                                        <h2>Add Medicine</h2>
                                        <p>
                                            Search inventory to add another
                                            medicine to the bill.
                                        </p>
                                    </div>
                                </div>

                                <div className="medicine-add-area">
                                    <div className="medicine-search-field">
                                        <span className="billing-search-icon">
                                            ⌕
                                        </span>
                                        <input
                                            type="text"
                                            placeholder="Search medicines..."
                                            value={medicineSearch}
                                            onChange={(e) => {
                                                setMedicineSearch(
                                                    e.target.value
                                                );
                                                setAddMedicine(null);
                                                setError("");
                                            }}
                                            autoComplete="off"
                                        />

                                        {medicineSearch && (
                                            <button
                                                type="button"
                                                className="billing-search-clear"
                                                onClick={() => {
                                                    setMedicineSearch("");
                                                    setAddMedicine(null);
                                                }}
                                                aria-label="Clear medicine search"
                                            >
                                                ×
                                            </button>
                                        )}

                                        {medicineSearch && !addMedicine && (
                                            <div className="medicine-dropdown">
                                                {filteredMedicines.length ===
                                                0 ? (
                                                    <div className="dropdown-empty">
                                                        No medicines found
                                                    </div>
                                                ) : (
                                                    filteredMedicines.map(
                                                        (medicine) => (
                                                            <button
                                                                key={medicine.id}
                                                                type="button"
                                                                onClick={() =>
                                                                    handleSelectMedicine(
                                                                        medicine
                                                                    )
                                                                }
                                                            >
                                                                <span className="billing-medicine-avatar">
                                                                    Rx
                                                                </span>
                                                                <span className="billing-dropdown-info">
                                                                    <strong>
                                                                        {medicine.name}
                                                                    </strong>
                                                                    <small>
                                                                        Stock:{" "}
                                                                        {medicine.stock ??
                                                                            0}
                                                                    </small>
                                                                </span>
                                                                <strong className="billing-dropdown-price">
                                                                    ₹
                                                                    {Number(
                                                                        medicine.price ||
                                                                        0
                                                                    ).toFixed(2)}
                                                                </strong>
                                                            </button>
                                                        )
                                                    )
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {addMedicine && (
                                        <div className="add-medicine-row">
                                            <div className="billing-selected-medicine-info">
                                                <span>SELECTED MEDICINE</span>
                                                <strong>
                                                    {addMedicine.name}
                                                </strong>
                                                <small>
                                                    Available stock:{" "}
                                                    {addMedicine.stock ?? 0}
                                                </small>
                                            </div>

                                            <div className="billing-add-quantity">
                                                <label htmlFor="billing-add-quantity">
                                                    Quantity
                                                </label>
                                                <input
                                                    id="billing-add-quantity"
                                                    type="number"
                                                    min="1"
                                                    max={Number(
                                                        addMedicine.stock || 0
                                                    )}
                                                    step="1"
                                                    value={addQuantity}
                                                    onChange={(e) =>
                                                        setAddQuantity(
                                                            e.target.value === ""
                                                                ? ""
                                                                : Number(
                                                                      e.target.value
                                                                  )
                                                        )
                                                    }
                                                />
                                            </div>

                                            <button
                                                type="button"
                                                className="add-btn"
                                                onClick={handleAddMedicine}
                                            >
                                                <span>+</span>
                                                Add to Bill
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}

                        {/* BILL ITEMS */}
                        {!showSuccessModal && (
                            <section className="billing-card bill-section">
                                <div className="billing-section-heading">
                                    <span className="billing-section-number">
                                        04
                                    </span>
                                    <div>
                                        <h2>Bill Items</h2>
                                        <p>
                                            Review quantities and medicine
                                            prices before submitting.
                                        </p>
                                    </div>

                                    <span className="billing-item-count">
                                        {billItems.length} item
                                        {billItems.length !== 1 ? "s" : ""}
                                    </span>
                                </div>

                                <div className="billing-table-wrapper">
                                    <table className="billing-table">
                                        <thead>
                                            <tr>
                                                <th>Medicine</th>
                                                <th>Quantity</th>
                                                <th>Unit Price</th>
                                                <th>Total</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {billItems.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan="5"
                                                        className="empty-table"
                                                    >
                                                        <div className="billing-empty-icon">
                                                            Rx
                                                        </div>
                                                        <strong>
                                                            No medicines added
                                                        </strong>
                                                        <span>
                                                            Select a patient and
                                                            add medicines to
                                                            prepare a bill.
                                                        </span>
                                                    </td>
                                                </tr>
                                            ) : (
                                                billItems.map((item) => (
                                                    <tr key={item.id}>
                                                        <td>
                                                            <div className="billing-table-medicine">
                                                                <span className="billing-table-medicine-icon">
                                                                    Rx
                                                                </span>
                                                                <strong>
                                                                    {item.productName}
                                                                </strong>
                                                            </div>
                                                        </td>

                                                        <td>
                                                            <input
                                                                className="table-quantity"
                                                                type="number"
                                                                min="1"
                                                                max={item.stock}
                                                                step="1"
                                                                value={
                                                                    item.quantity
                                                                }
                                                                onChange={(e) =>
                                                                    handleQuantityChange(
                                                                        item.id,
                                                                        e.target.value
                                                                    )
                                                                }
                                                            />
                                                        </td>

                                                        <td>
                                                            <span className="billing-unit-price">
                                                                ₹
                                                                {Number(
                                                                    item.unitPrice
                                                                ).toFixed(2)}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <strong className="billing-line-total">
                                                                ₹
                                                                {getItemTotal(
                                                                    item
                                                                ).toFixed(2)}
                                                            </strong>
                                                        </td>

                                                        <td>
                                                            <button
                                                                type="button"
                                                                className="delete-btn"
                                                                onClick={() =>
                                                                    handleRemoveItem(
                                                                        item.id
                                                                    )
                                                                }
                                                                aria-label={`Remove ${item.productName}`}
                                                            >
                                                                ×
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* TOTALS */}
                                <div className="billing-bottom">
                                    <div className="billing-totals-card">
                                        <div className="billing-fee-row">
                                            <span>Doctor Fee</span>
                                            <strong>
                                                ₹{doctorFee.toFixed(2)}
                                            </strong>
                                        </div>

                                        <div className="billing-fee-row">
                                            <span>Medicine Total</span>
                                            <strong>
                                                ₹{medicineTotal.toFixed(2)}
                                            </strong>
                                        </div>

                                        <div className="grand-total">
                                            <span>Grand Total</span>
                                            <strong>
                                                ₹{grandTotal.toFixed(2)}
                                            </strong>
                                        </div>

                                        <button
                                            type="button"
                                            className="submit-btn"
                                            onClick={handleSubmit}
                                            disabled={
                                                saving ||
                                                loadingPatient ||
                                                billItems.length === 0
                                            }
                                        >
                                            {saving ? (
                                                <>
                                                    <span className="billing-small-spinner" />
                                                    Creating Bill...
                                                </>
                                            ) : (
                                                <>
                                                    <span>✓</span>
                                                    Create Bill
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </section>
                        )}
                    </>
                )}

                {/* SUCCESS MODAL */}
                {showSuccessModal && (
                    <div className="billing-modal-overlay">
                        <div
                            className="billing-success-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="billing-success-title"
                        >
                            <div className="billing-success-icon">✓</div>

                            <span className="billing-success-eyebrow">
                                BILLING COMPLETE
                            </span>

                            <h2 id="billing-success-title">
                                Bill Created Successfully
                            </h2>

                            <p>
                                Your bill has been created successfully.
                            </p>

                            {createdBillId != null && (
                                <div className="billing-success-id">
                                    Bill ID: #{createdBillId}
                                </div>
                            )}

                            <div className="billing-success-total">
                                <span>Total Amount</span>
                                <strong>
                                    ₹{createdBillTotal.toFixed(2)}
                                </strong>
                            </div>

                            <div className="billing-modal-actions">
                                {createdBillId != null && (
                                    <button
                                        type="button"
                                        className="billing-modal-see-btn"
                                        onClick={() =>
                                            navigate(
                                                `/billing/${createdBillId}`
                                            )
                                        }
                                    >
                                        View Bill
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className="billing-modal-ok-btn"
                                    onClick={() => {
                                        setShowSuccessModal(false);
                                        navigate("/billing-list");
                                    }}
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <footer className="billing-page-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Billing & Pharmacy Management</span>
                </footer>
            </main>
        </div>
    );
}

export default Billing;