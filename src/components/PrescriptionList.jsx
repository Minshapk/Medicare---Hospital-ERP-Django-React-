
import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./PrescriptionList.css";

const API_BASE = "http://127.0.0.1:8000/api";
const PRESCRIPTION_API = `${API_BASE}/prescription/`;

const getToken = () =>
    localStorage.getItem("access") ||
    localStorage.getItem("access_token");

const getList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.prescriptions)) return data.prescriptions;
    if (Array.isArray(data?.data)) return data.data;
    return [];
};

/* Display empty values safely */
const displayValue = (value) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "-";
    }

    if (typeof value === "object") {
        return (
            value.name ||
            value.medicine_name ||
            value.patient_name ||
            value.doctor_name ||
            value.full_name ||
            value.username ||
            (value.id ? `#${value.id}` : "-")
        );
    }

    return String(value);
};

const getRelationName = (value) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "-";
    }

    if (typeof value === "object") {
        return (
            value.name ||
            value.patient_name ||
            value.doctor_name ||
            value.full_name ||
            value.username ||
            (value.id ? `#${value.id}` : "-")
        );
    }

    return String(value);
};

const getAppointment = (value) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "-";
    }

    if (typeof value === "object") {
        return value.id ? `#${value.id}` : "-";
    }

    return `#${value}`;
};

const getMedicineName = (medicine) => {
    if (
        medicine === null ||
        medicine === undefined ||
        medicine === ""
    ) {
        return "-";
    }

    if (typeof medicine === "object") {
        return (
            medicine.name ||
            medicine.medicine_name ||
            medicine.generic_name ||
            (medicine.id ? `Medicine #${medicine.id}` : "-")
        );
    }

    if (typeof medicine === "number") {
        return `Medicine #${medicine}`;
    }

    return String(medicine);
};

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const getMedicines = (prescription) => {
    if (
        Array.isArray(prescription.medicines) &&
        prescription.medicines.length > 0
    ) {
        return prescription.medicines;
    }

    /* Support prescriptions stored in the main record */
    if (
        prescription.medicine ||
        prescription.medicine_name ||
        prescription.dosage ||
        prescription.frequency ||
        prescription.duration ||
        prescription.instructions
    ) {
        return [
            {
                medicine:
                    prescription.medicine ??
                    prescription.medicine_name ??
                    "",
                dosage: prescription.dosage,
                frequency: prescription.frequency,
                duration: prescription.duration,
                instructions: prescription.instructions,
            },
        ];
    }

    return [];
};

function PrescriptionList() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const getPrescriptions = useCallback(
        async (isRefresh = false) => {
            const token = getToken();

            if (!token) {
                setError(
                    "Login token not found. Please log in again."
                );
                setLoading(false);
                setRefreshing(false);
                return false;
            }

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            try {
                const response = await axios.get(
                    PRESCRIPTION_API,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const list = getList(response.data);

                console.log(
                    "PRESCRIPTION LIST RESPONSE:",
                    response.data
                );

                setPrescriptions(list);
                return true;
            } catch (err) {
                console.error(
                    "Prescription List Error:",
                    err.response?.data || err
                );

                const status = err.response?.status;

                setError(
                    status === 401
                        ? "Your session has expired. Please log in again."
                        : status === 403
                          ? "You do not have permission to view prescriptions."
                          : status === 404
                            ? "Prescription list API was not found. Check the Django URL."
                            : status === 405
                              ? "This API does not allow GET requests. Check the prescription list endpoint."
                              : err.response?.data?.detail ||
                                err.response?.data?.error ||
                                "Failed to load prescriptions. Please try again."
                );

                return false;
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        []
    );

    useEffect(() => {
        getPrescriptions();
    }, [getPrescriptions]);

    const filteredPrescriptions = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        if (!query) {
            return prescriptions;
        }

        return prescriptions.filter((prescription) => {
            const medicines = getMedicines(prescription);

            const values = [
                prescription.id,
                getRelationName(prescription.patient),
                getRelationName(prescription.doctor),
                getAppointment(prescription.appointment),
                prescription.diagnosis,
                prescription.notes,
                prescription.instructions,
                prescription.date,
                prescription.created_at,
                prescription.prescription_date,
                ...medicines.flatMap((medicine) => [
                    getMedicineName(
                        medicine.medicine ??
                        medicine.medicine_name
                    ),
                    medicine.dosage,
                    medicine.frequency,
                    medicine.duration,
                    medicine.instructions,
                ]),
            ];

            return values.some((value) =>
                String(value ?? "")
                    .toLowerCase()
                    .includes(query)
            );
        });
    }, [prescriptions, searchTerm]);

    const handleDelete = async (id) => {
        if (!id) {
            setError("Prescription ID is missing.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this prescription?"
        );

        if (!confirmed) {
            return;
        }

        const token = getToken();

        if (!token) {
            setError(
                "Login token not found. Please log in again."
            );
            return;
        }

        setDeletingId(id);
        setError("");
        setMessage("");

        try {
            await axios.delete(
                `${API_BASE}/prescription/delete/${id}/`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setMessage(
                "Prescription deleted successfully."
            );

            await getPrescriptions(true);
        } catch (err) {
            console.error(
                "Prescription Delete Error:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Failed to delete prescription. Check the delete API URL and permissions."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const handleRefresh = () => {
        setMessage("");
        getPrescriptions(true);
    };

    if (loading) {
        return (
            <main className="prescription-list-page">
                <div className="prescription-list-container">
                    <div className="prescription-list-state">
                        <span className="prescription-list-loader" />
                        <h2>Loading prescriptions</h2>
                        <p>
                            Please wait while the records are retrieved.
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    const totalMedicineEntries = prescriptions.reduce(
        (total, prescription) =>
            total + getMedicines(prescription).length,
        0
    );

    return (
        <main className="prescription-list-page">
            <div className="prescription-list-container">

                {/* Header */}
                <header className="prescription-list-header">
                    <div className="prescription-list-heading">
                        <span className="prescription-list-eyebrow">
                            MEDICARE / MEDICAL RECORDS
                        </span>

                        <h1>Prescription List</h1>

                        <p>
                            View and manage prescription records for patients.
                        </p>
                    </div>

                    <div className="prescription-list-header-actions">
                        <button
                            type="button"
                            className="prescription-list-refresh-btn"
                            onClick={handleRefresh}
                            disabled={refreshing}
                        >
                            <span aria-hidden="true">↻</span>
                            {refreshing
                                ? "Refreshing..."
                                : "Refresh"}
                        </button>

                        <Link
                            to="/add-prescription"
                            className="prescription-list-add-btn"
                        >
                            <span aria-hidden="true">+</span>
                            Add Prescription
                        </Link>
                    </div>
                </header>

                {/* Error message */}
                {error && (
                    <div
                        className="prescription-list-alert"
                        role="alert"
                    >
                        <span className="prescription-list-alert-icon">
                            !
                        </span>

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

                {/* Success message */}
                {message && (
                    <div
                        className="prescription-list-success"
                        role="status"
                    >
                        <span aria-hidden="true">✓</span>
                        {message}
                    </div>
                )}

                {/* Summary cards */}
                <section className="prescription-list-summary">
                    <article className="prescription-list-summary-card">
                        <div className="prescription-list-summary-icon">
                            P
                        </div>

                        <div>
                            <span>Total Prescriptions</span>
                            <strong>{prescriptions.length}</strong>
                            <small>
                                Saved prescription records
                            </small>
                        </div>
                    </article>

                    <article className="prescription-list-summary-card">
                        <div className="prescription-list-summary-icon">
                            M
                        </div>

                        <div>
                            <span>Medicine Entries</span>
                            <strong>{totalMedicineEntries}</strong>
                            <small>
                                Medicine entries across prescriptions
                            </small>
                        </div>
                    </article>
                </section>

                {/* List panel */}
                <section className="prescription-list-panel">
                    <div className="prescription-list-panel-heading">
                        <div>
                            <h2>All Prescriptions</h2>
                            <p>
                                Search by patient, doctor, prescription ID
                                or medicine.
                            </p>
                        </div>

                        <span className="prescription-list-count">
                            {filteredPrescriptions.length}{" "}
                            {filteredPrescriptions.length === 1
                                ? "record"
                                : "records"}
                        </span>
                    </div>

                    {/* Search */}
                    <div className="prescription-list-search-row">
                        <div className="prescription-list-search">
                            <span aria-hidden="true">⌕</span>

                            <input
                                type="search"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                                placeholder="Search prescriptions..."
                                aria-label="Search prescriptions"
                            />

                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => setSearchTerm("")}
                                    aria-label="Clear search"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Empty state */}
                    {filteredPrescriptions.length === 0 ? (
                        <div className="prescription-list-empty">
                            <div className="prescription-list-empty-icon">
                                P
                            </div>

                            <h3>
                                {searchTerm
                                    ? "No matching prescriptions"
                                    : "No prescriptions found"}
                            </h3>

                            <p>
                                {searchTerm
                                    ? "Try another search term."
                                    : "Prescriptions will appear here after they have been saved successfully."}
                            </p>

                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => setSearchTerm("")}
                                >
                                    Clear search
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="prescription-list-table-wrap">
                            <table className="prescription-list-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Patient</th>
                                        <th>Doctor</th>
                                        <th>Appointment</th>
                                        <th>Medicine</th>
                                        <th>Dosage</th>
                                        <th>Frequency</th>
                                        <th>Duration</th>
                                        <th>Notes / Instructions</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredPrescriptions.flatMap(
                                        (prescription) => {
                                            const medicines =
                                                getMedicines(prescription);

                                            const medicineRows =
                                                medicines.length > 0
                                                    ? medicines
                                                    : [null];

                                            return medicineRows.map(
                                                (medicine, index) => (
                                                    <tr
                                                        key={`${prescription.id}-${index}`}
                                                    >
                                                        <td>
                                                            <strong className="prescription-list-id">
                                                                #{displayValue(
                                                                    prescription.id
                                                                )}
                                                            </strong>
                                                        </td>

                                                        <td>
                                                            {getRelationName(
                                                                prescription.patient
                                                            )}
                                                        </td>

                                                        <td>
                                                            {getRelationName(
                                                                prescription.doctor
                                                            )}
                                                        </td>

                                                        <td>
                                                            {getAppointment(
                                                                prescription.appointment
                                                            )}
                                                        </td>

                                                        <td>
                                                            {medicine
                                                                ? getMedicineName(
                                                                      medicine.medicine ??
                                                                      medicine.medicine_name
                                                                  )
                                                                : "No medicine details"}
                                                        </td>

                                                        <td>
                                                            {displayValue(
                                                                medicine?.dosage
                                                            )}
                                                        </td>

                                                        <td>
                                                            {displayValue(
                                                                medicine?.frequency
                                                            )}
                                                        </td>

                                                        <td>
                                                            {displayValue(
                                                                medicine?.duration
                                                            )}
                                                        </td>

                                                        <td className="prescription-list-notes">
                                                            {displayValue(
                                                                medicine?.instructions ||
                                                                prescription.notes ||
                                                                prescription.instructions
                                                            )}
                                                        </td>

                                                        <td>
                                                            {formatDate(
                                                                prescription.date ||
                                                                prescription.created_at ||
                                                                prescription.prescription_date
                                                            )}
                                                        </td>

                                                        <td>
                                                            {index === 0 && (
                                                                <div className="prescription-list-row-actions">
                                                                    <Link
                                                                        to={`/edit-prescription/${prescription.id}`}
                                                                        className="prescription-list-edit-btn"
                                                                    >
                                                                        Edit
                                                                    </Link>

                                                                    <button
                                                                        type="button"
                                                                        className="prescription-list-delete-btn"
                                                                        onClick={() =>
                                                                            handleDelete(
                                                                                prescription.id
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            deletingId ===
                                                                            prescription.id
                                                                        }
                                                                    >
                                                                        {deletingId ===
                                                                        prescription.id
                                                                            ? "Deleting..."
                                                                            : "Delete"}
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                )
                                            );
                                        }
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {filteredPrescriptions.length > 0 && (
                        <div className="prescription-list-table-footer">
                            Showing {filteredPrescriptions.length} prescription{" "}
                            {filteredPrescriptions.length === 1
                                ? "record"
                                : "records"}
                        </div>
                    )}
                </section>

                {/* Footer */}
                <footer className="prescription-list-footer">
                    <div className="prescription-list-footer-brand">
                        <span>M</span>
                        <strong>Medicare</strong>
                    </div>

                    <p>Prescription management</p>
                </footer>
            </div>
        </main>
    );
}

export default PrescriptionList;
