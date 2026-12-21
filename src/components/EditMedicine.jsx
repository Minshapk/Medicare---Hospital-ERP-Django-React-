import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams, Link } from "react-router-dom";
import "./EditMedicine.css";

const API_BASE = "http://127.0.0.1:8000";

function EditMedicine() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [quantity, setQuantity] = useState("");
    const [stock, setStock] = useState("");
    const [expiryDate, setExpiryDate] = useState("");
    const [medicineImage, setMedicineImage] = useState(null);
    const [currentImage, setCurrentImage] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const getToken = () =>
        localStorage.getItem("access") ||
        localStorage.getItem("access_token");

    // Try alternate URLs only when a route is not found.
    const getWithFallback = async (urls, config) => {
        let lastError;

        for (const url of urls) {
            try {
                return await axios.get(url, config);
            } catch (err) {
                lastError = err;

                if (
                    err.response?.status !== 404 &&
                    err.response?.status !== 405
                ) {
                    throw err;
                }
            }
        }

        throw lastError;
    };

    const setMedicineFields = (rawData) => {
        const data = rawData?.medicine || rawData;

        setName(data.name ?? "");
        setDescription(data.description ?? "");
        setPrice(data.price ?? "");
        setQuantity(data.quantity ?? "");
        setStock(data.stock ?? "");
        setExpiryDate(
            data.expiry_date
                ? String(data.expiry_date).split("T")[0]
                : ""
        );

        const imagePath =
            data.medicine_image || data.image || "";

        if (imagePath) {
            const imageUrl = String(imagePath);

            setCurrentImage(
                imageUrl.startsWith("http")
                    ? imageUrl
                    : `${API_BASE}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`
            );
        } else {
            setCurrentImage("");
        }
    };

    // Load existing medicine data
    useEffect(() => {
        let active = true;

        const loadMedicine = async () => {
            const token = getToken();

            if (!token) {
                setLoading(false);
                navigate("/login");
                return;
            }

            if (!id) {
                setError("Medicine ID is missing.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            };

            try {
                let medicineData;

                // First try the expected single-medicine endpoint,
                // then the original URL from the existing code.
                try {
                    const response = await getWithFallback(
                        [
                            `${API_BASE}/api/medicine/${id}/`,
                            `${API_BASE}/medicine/${id}/`,
                        ],
                        config
                    );

                    medicineData = response.data?.medicine ||
                        response.data;

                    // A wrapped detail response is supported above.
                    if (
                        !medicineData ||
                        Array.isArray(medicineData) ||
                        typeof medicineData !== "object" ||
                        medicineData.id == null
                    ) {
                        medicineData = null;
                    }
                } catch (detailError) {
                    // Fall back to the known working list endpoint
                    // if no single-medicine endpoint exists.
                    if (
                        detailError.response?.status !== 404 &&
                        detailError.response?.status !== 405
                    ) {
                        throw detailError;
                    }
                }

                if (!medicineData) {
                    const listResponse = await axios.get(
                        `${API_BASE}/api/medicine-list/`,
                        config
                    );

                    const listData = Array.isArray(listResponse.data)
                        ? listResponse.data
                        : Array.isArray(listResponse.data?.results)
                        ? listResponse.data.results
                        : [];

                    medicineData = listData.find(
                        (item) => String(item.id) === String(id)
                    );

                    if (!medicineData) {
                        throw new Error(
                            `Medicine ID ${id} was not found in the medicine list.`
                        );
                    }
                }

                if (active) {
                    console.log("Medicine Details:", medicineData);
                    setMedicineFields(medicineData);
                }
            } catch (err) {
                console.error(
                    "Medicine Loading Error:",
                    err.response?.data || err
                );

                if (!active) return;

                if (err.response?.status === 401) {
                    localStorage.removeItem("access");
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh");
                    localStorage.removeItem("refresh_token");

                    navigate("/login");
                    return;
                }

                setError(
                    err.response?.data?.detail ||
                    err.response?.data?.error ||
                    err.message ||
                    "Unable to load medicine details."
                );
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadMedicine();

        return () => {
            active = false;
        };
    }, [id, navigate]);

    // Save updated medicine
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (
            !name.trim() ||
            price === "" ||
            quantity === "" ||
            stock === "" ||
            !expiryDate
        ) {
            alert("Please fill all required fields.");
            return;
        }

        if (
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            !Number.isFinite(Number(quantity)) ||
            Number(quantity) < 0 ||
            !Number.isFinite(Number(stock)) ||
            Number(stock) < 0
        ) {
            alert("Please enter valid price, quantity and stock values.");
            return;
        }

        const token = getToken();

        if (!token) {
            alert("Session expired. Please login again.");
            navigate("/login");
            return;
        }

        const formData = new FormData();

        formData.append("name", name.trim());
        formData.append("description", description);
        formData.append("price", price);
        formData.append("quantity", quantity);
        formData.append("stock", stock);
        formData.append("expiry_date", expiryDate);

        if (medicineImage) {
            formData.append("medicine_image", medicineImage);
        }

        setSaving(true);

        const config = {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        };

        try {
            let response;

            try {
                response = await axios.put(
                    `${API_BASE}/api/medicine/update/${id}/`,
                    formData,
                    config
                );
            } catch (firstError) {
                // Preserve compatibility with the original update URL
                // if the /api/ route does not exist.
                if (
                    firstError.response?.status !== 404 &&
                    firstError.response?.status !== 405
                ) {
                    throw firstError;
                }

                response = await axios.put(
                    `${API_BASE}/medicine/update/${id}/`,
                    formData,
                    config
                );
            }

            console.log("Medicine Updated:", response.data);

            alert("Medicine Updated Successfully");
            navigate("/medicines");
        } catch (err) {
            console.error(
                "Medicine Update Error:",
                err.response?.data || err
            );

            if (err.response?.status === 401) {
                localStorage.removeItem("access");
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh");
                localStorage.removeItem("refresh_token");

                alert("Session expired. Please login again.");
                navigate("/login");
            } else {
                alert(
                    err.response?.data
                        ? JSON.stringify(err.response.data, null, 2)
                        : err.message || "Medicine update failed."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="edit-medicine-page">
                <main className="edit-medicine-main">
                    <div className="edit-medicine-navigation">
                        <Link
                            to="/admin-dashboard"
                            className="edit-medicine-dashboard-button"
                        >
                            ← Back to Dashboard
                        </Link>

                        <Link
                            to="/medicines"
                            className="edit-medicine-list-button"
                        >
                            Back to Medicine List →
                        </Link>
                    </div>

                    <div className="edit-medicine-state-card">
                        <div className="edit-medicine-spinner" />
                        <h2>Loading Medicine</h2>
                        <p>
                            Please wait while medicine details are loaded.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="edit-medicine-page">
                <main className="edit-medicine-main">
                    <div className="edit-medicine-navigation">
                        <Link
                            to="/admin-dashboard"
                            className="edit-medicine-dashboard-button"
                        >
                            ← Back to Dashboard
                        </Link>

                        <Link
                            to="/medicines"
                            className="edit-medicine-list-button"
                        >
                            Back to Medicine List →
                        </Link>
                    </div>

                    <div className="edit-medicine-state-card edit-medicine-error-card">
                        <h2>Unable to Load Medicine</h2>
                        <p>{error}</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="edit-medicine-page">
            <main className="edit-medicine-main">
                {/* Navigation */}
                <div className="edit-medicine-navigation">
                    <Link
                        to="/admin-dashboard"
                        className="edit-medicine-dashboard-button"
                    >
                        <span>←</span>
                        Back to Dashboard
                    </Link>

                    <Link
                        to="/medicines"
                        className="edit-medicine-list-button"
                    >
                        Back to Medicine List
                        <span>→</span>
                    </Link>
                </div>

                {/* Page header */}
                <div className="edit-medicine-page-header">
                    <div>
                        <span className="edit-medicine-eyebrow">
                            HOSPITAL ERP / PHARMACY MANAGEMENT
                        </span>

                        <h1>Edit Medicine</h1>

                        <p>
                            Update medicine details, pricing and inventory.
                        </p>
                    </div>

                    <span className="edit-medicine-id-badge">
                        Medicine ID: {id}
                    </span>
                </div>

                {/* Edit form */}
                <form
                    className="edit-medicine-box"
                    onSubmit={handleUpdate}
                >
                    <div className="edit-medicine-card-heading">
                        <div className="edit-medicine-card-icon">
                            Rx
                        </div>

                        <div>
                            <h2>Medicine Information</h2>
                            <p>
                                Edit the loaded details and save your changes.
                            </p>
                        </div>
                    </div>

                    {/* Basic information */}
                    <section className="edit-medicine-section">
                        <div className="edit-medicine-section-heading">
                            <span>01</span>
                            <h3>Basic Information</h3>
                        </div>

                        <div className="edit-medicine-grid">
                            <div className="edit-medicine-field">
                                <label htmlFor="edit-medicine-name">
                                    Medicine Name <span>*</span>
                                </label>

                                <input
                                    id="edit-medicine-name"
                                    type="text"
                                    value={name}
                                    placeholder="Enter medicine name"
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="edit-medicine-field">
                                <label htmlFor="edit-medicine-expiry">
                                    Expiry Date <span>*</span>
                                </label>

                                <input
                                    id="edit-medicine-expiry"
                                    type="date"
                                    value={expiryDate}
                                    onChange={(e) =>
                                        setExpiryDate(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="edit-medicine-field edit-medicine-full">
                                <label htmlFor="edit-medicine-description">
                                    Description
                                </label>

                                <textarea
                                    id="edit-medicine-description"
                                    value={description}
                                    placeholder="Enter medicine description"
                                    rows="4"
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                />
                            </div>
                        </div>
                    </section>

                    {/* Price and stock */}
                    <section className="edit-medicine-section">
                        <div className="edit-medicine-section-heading">
                            <span>02</span>
                            <h3>Price & Inventory</h3>
                        </div>

                        <div className="edit-medicine-grid">
                            <div className="edit-medicine-field">
                                <label htmlFor="edit-medicine-price">
                                    Price (₹) <span>*</span>
                                </label>

                                <input
                                    id="edit-medicine-price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={price}
                                    placeholder="Enter price"
                                    onChange={(e) =>
                                        setPrice(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="edit-medicine-field">
                                <label htmlFor="edit-medicine-quantity">
                                    Quantity <span>*</span>
                                </label>

                                <input
                                    id="edit-medicine-quantity"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={quantity}
                                    placeholder="Enter quantity"
                                    onChange={(e) =>
                                        setQuantity(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="edit-medicine-field">
                                <label htmlFor="edit-medicine-stock">
                                    Stock <span>*</span>
                                </label>

                                <input
                                    id="edit-medicine-stock"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={stock}
                                    placeholder="Enter stock"
                                    onChange={(e) =>
                                        setStock(e.target.value)
                                    }
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    {/* Medicine image */}
                    <section className="edit-medicine-section">
                        <div className="edit-medicine-section-heading">
                            <span>03</span>
                            <h3>Medicine Image</h3>
                        </div>

                        {currentImage && (
                            <div className="edit-medicine-image-preview">
                                <img
                                    src={currentImage}
                                    alt="Current medicine"
                                />
                                <span>Current medicine image</span>
                            </div>
                        )}

                        <div className="edit-medicine-field">
                            <label htmlFor="edit-medicine-image">
                                Upload New Image
                            </label>

                            <input
                                id="edit-medicine-image"
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setMedicineImage(
                                        e.target.files?.[0] || null
                                    )
                                }
                            />

                            <span className="edit-medicine-hint">
                                Leave empty to keep the existing image.
                            </span>
                        </div>

                        {medicineImage && (
                            <p className="edit-medicine-selected-file">
                                Selected: {medicineImage.name}
                            </p>
                        )}
                    </section>

                    {/* Buttons */}
                    <div className="edit-medicine-actions">
                        <span className="edit-medicine-required-note">
                            <span>*</span> Required fields
                        </span>

                        <div className="edit-medicine-action-buttons">
                            <button
                                type="button"
                                className="edit-medicine-cancel-button"
                                onClick={() => navigate("/medicines")}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="edit-medicine-save-button"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <span className="edit-medicine-button-spinner" />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <span>✓</span>
                                        Update Medicine
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>

                <footer className="edit-medicine-footer">
                    <strong>✚ Hospital ERP</strong>
                    <span>Pharmacy Management</span>
                </footer>
            </main>
        </div>
    );
}

export default EditMedicine;