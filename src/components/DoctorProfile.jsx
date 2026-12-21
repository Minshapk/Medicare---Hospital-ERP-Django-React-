
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./DoctorProfile.css";

const API_URL = "http://127.0.0.1:8000";
const API_BASE = `${API_URL}/api`;

const getListData = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.doctors)) return data.doctors;
  return [];
};

const getDisplayValue = (...values) => {
  for (const value of values) {
    if (value !== null && value !== undefined && value !== "") {
      return value;
    }
  }

  return "";
};

const getObjectName = (value) => {
  if (value && typeof value === "object") {
    return (
      value.department_name ||
      value.name ||
      value.title ||
      value.username ||
      ""
    );
  }

  return value || "";
};

function DoctorProfile() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token =
    localStorage.getItem("access") ||
    localStorage.getItem("access_token");

  const role = (
    localStorage.getItem("role") || ""
  ).trim().toLowerCase();

  const dashboardPath =
    role === "doctor"
      ? "/doctor-dashboard"
      : role === "receptionist"
        ? "/reception-dashboard"
        : role === "pharmacist" || role === "pharmacy"
          ? "/pharmacy-dashboard"
          : "/admin-dashboard";

  const getDoctorImageUrl = useCallback((image) => {
    if (!image || typeof image !== "string") return "";

    const trimmedImage = image.trim();

    if (!trimmedImage) return "";

    if (
      trimmedImage.startsWith("http://") ||
      trimmedImage.startsWith("https://")
    ) {
      return trimmedImage;
    }

    return `${API_URL}${
      trimmedImage.startsWith("/") ? "" : "/"
    }${trimmedImage}`;
  }, []);

  const loadProfile = useCallback(async () => {
    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    setLoading(true);
    setError("");
    setDoctor(null);

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      let selectedDoctor = null;

      if (id) {
        // Specific doctor profile
        const response = await axios.get(
          `${API_BASE}/doctor-list/`,
          config
        );

        const doctorList = getListData(response.data);

        selectedDoctor = doctorList.find(
          (item) => String(item.id) === String(id)
        );

        if (!selectedDoctor) {
          throw new Error(
            "Doctor profile not found. Please check the doctor ID."
          );
        }
      } else {
        // Logged-in doctor's own profile
        const response = await axios.get(
          `${API_BASE}/my-doctor-profile/`,
          config
        );

        const data = response.data;

        if (Array.isArray(data)) {
          selectedDoctor = data[0] || null;
        } else if (Array.isArray(data?.results)) {
          selectedDoctor = data.results[0] || null;
        } else {
          selectedDoctor =
            data?.doctor ||
            data?.profile ||
            data?.data ||
            data;
        }

        if (
          !selectedDoctor ||
          typeof selectedDoctor !== "object"
        ) {
          throw new Error(
            "Your doctor profile was not returned by the server."
          );
        }
      }

      setDoctor(selectedDoctor);
    } catch (err) {
      console.error(
        "Doctor Profile Error:",
        err.response?.data || err
      );

      if (err.response?.status === 401) {
        [
          "access",
          "access_token",
          "refresh",
          "refresh_token",
        ].forEach((key) => localStorage.removeItem(key));

        navigate("/", { replace: true });
        return;
      }

      setError(
        err.response?.data?.detail ||
          err.response?.data?.error ||
          err.message ||
          "Unable to load doctor profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [id, navigate, token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const getDoctorDetails = (item) => {
    if (!item) return {};

    const user =
      item.user && typeof item.user === "object"
        ? item.user
        : {};

    const department = getObjectName(
      getDisplayValue(
        item.department_name,
        item.department,
        item.department_details
      )
    );

    const firstName = user.first_name || "";
    const lastName = user.last_name || "";
    const combinedName = `${firstName} ${lastName}`.trim();

    return {
      id: getDisplayValue(item.id, item.doctor_id, "—"),

      name: getDisplayValue(
        item.doctor_name,
        item.full_name,
        item.name,
        user.full_name,
        combinedName,
        user.username,
        "Doctor"
      ),

      email: getDisplayValue(
        item.email,
        item.email_address,
        user.email,
        "Not available"
      ),

      phone: getDisplayValue(
        item.phone,
        item.phone_number,
        item.mobile,
        item.mobile_number,
        user.phone,
        user.phone_number,
        user.mobile,
        "Not available"
      ),

      department: department || "Not assigned",

      specialisation: getDisplayValue(
        item.specialisation,
        item.specialization,
        item.speciality,
        "Not specified"
      ),

      qualification: getDisplayValue(
        item.qualification,
        item.qualifications,
        item.education,
        "Not available"
      ),

      experience: getDisplayValue(
        item.experience,
        item.experience_years,
        item.years_of_experience,
        0
      ),

      address: getDisplayValue(
        item.address,
        item.full_address,
        user.address,
        "Address not available"
      ),

      image: getDisplayValue(
        item.doctor_image,
        item.profile_image,
        item.image,
        item.photo,
        ""
      ),
    };
  };

  const profile = getDoctorDetails(doctor);
  const doctorImage = getDoctorImageUrl(profile.image);

  const doctorInitial =
    String(profile.name || "D").trim().charAt(0).toUpperCase() ||
    "D";

  if (loading) {
    return (
      <div className="doctor-profile-page">
        <main className="profile-content">
          <div className="profile-dashboard-row">
            <Link
              to={dashboardPath}
              className="profile-dashboard-button"
            >
              <span aria-hidden="true">←</span>
              Back to Dashboard
            </Link>
          </div>

          <div className="profile-state-card">
            <div className="profile-spinner" />
            <h2>Loading Doctor Profile</h2>
            <p>Please wait while the details are loaded.</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="doctor-profile-page">
        <main className="profile-content">
          <div className="profile-dashboard-row">
            <Link
              to={dashboardPath}
              className="profile-dashboard-button"
            >
              <span aria-hidden="true">←</span>
              Back to Dashboard
            </Link>
          </div>

          <div className="profile-state-card">
            <div className="profile-state-icon">!</div>

            <h2>Doctor Profile</h2>

            <p>
              {error || "Doctor details are not available."}
            </p>

            <button
              type="button"
              className="profile-primary-button"
              onClick={loadProfile}
            >
              Try Again
            </button>

            {id && (
              <Link
                to="/doctors"
                className="profile-outline-button"
              >
                Back to Doctor List
              </Link>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="doctor-profile-page">
      <main className="profile-content">
        {/* DASHBOARD BUTTON */}
        <div className="profile-dashboard-row">
          <Link
            to={dashboardPath}
            className="profile-dashboard-button"
          >
            <span aria-hidden="true">←</span>
            Back to Dashboard
          </Link>
        </div>

        {/* BREADCRUMB */}
        <div className="profile-breadcrumb">
          <Link to={dashboardPath}>Dashboard</Link>
          <span>/</span>

          {id && (
            <>
              <Link to="/doctors">Doctors</Link>
              <span>/</span>
            </>
          )}

          <strong>Profile</strong>
        </div>

        {/* PAGE HEADING */}
        <section className="profile-page-heading">
          <div>
            <span className="profile-eyebrow">
              MEDICARE / DOCTOR MANAGEMENT
            </span>

            <h1>Doctor Profile</h1>

            <p>
              View the doctor's personal and professional information.
            </p>
          </div>

          {id && (
            <Link
              to="/doctors"
              className="profile-outline-button"
            >
              Back to Doctors
            </Link>
          )}
        </section>

        {/* DOCTOR SUMMARY */}
        <section className="profile-hero-card">
          <div className="profile-hero-accent" />

          <div className="profile-hero-content">
            <div className="profile-image-wrapper">
              {doctorImage && (
                <img
                  src={doctorImage}
                  alt={profile.name}
                  className="profile-doctor-image"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";

                    event.currentTarget.nextElementSibling
                      ?.classList.remove(
                        "profile-default-image-hidden"
                      );
                  }}
                />
              )}

              <div
                className={`profile-default-image ${
                  doctorImage
                    ? "profile-default-image-hidden"
                    : ""
                }`}
              >
                {doctorInitial}
              </div>

              <span
                className="profile-image-status"
                title="Doctor profile"
              />
            </div>

            <div className="profile-hero-info">
              <span className="profile-role">
                DOCTOR PROFILE
              </span>

              <h2>{profile.name}</h2>

              <p className="profile-specialisation">
                {profile.specialisation}
              </p>

              <div className="profile-hero-meta">
                <span>
                  <b>Doctor ID:</b> {profile.id}
                </span>

                <span>
                  <b>Department:</b> {profile.department}
                </span>
              </div>
            </div>

            {doctor.id && (
              <Link
                to={`/edit-doctor/${doctor.id}`}
                className="profile-edit-button"
              >
                <span aria-hidden="true">✎</span>
                Edit Doctor
              </Link>
            )}
          </div>
        </section>

        {/* PROFESSIONAL INFORMATION */}
        <section className="profile-details-card">
          <div className="profile-section-heading">
            <div className="profile-section-icon">✚</div>

            <div>
              <h3>Professional Information</h3>
              <p>
                Doctor details registered in the system
              </p>
            </div>
          </div>

          <div className="details-grid">
            <div className="detail-item">
              <label>Doctor ID</label>

              <div className="detail-value">
                <span className="detail-icon">#</span>
                <span>{profile.id}</span>
              </div>
            </div>

            <div className="detail-item">
              <label>Full Name</label>

              <div className="detail-value">
                <span className="detail-icon">♙</span>
                <span>{profile.name}</span>
              </div>
            </div>

            <div className="detail-item">
              <label>Email Address</label>

              <div className="detail-value">
                <span className="detail-icon">✉</span>
                <span>{profile.email || "Not available"}</span>
              </div>
            </div>

            <div className="detail-item">
              <label>Phone Number</label>

              <div className="detail-value">
                <span className="detail-icon">☎</span>
                <span>{profile.phone || "Not available"}</span>
              </div>
            </div>

            <div className="detail-item">
              <label>Department</label>

              <div className="detail-value">
                <span className="detail-icon">▥</span>
                <span>{profile.department}</span>
              </div>
            </div>

            <div className="detail-item">
              <label>Specialisation</label>

              <div className="detail-value">
                <span className="detail-icon">⚕</span>
                <span>{profile.specialisation}</span>
              </div>
            </div>

            <div className="detail-item">
              <label>Qualification</label>

              <div className="detail-value">
                <span className="detail-icon">▤</span>
                <span>{profile.qualification}</span>
              </div>
            </div>

            <div className="detail-item">
              <label>Experience</label>

              <div className="detail-value">
                <span className="detail-icon">◷</span>

                <span>
                  {profile.experience}{" "}
                  {Number(profile.experience) === 1
                    ? "year"
                    : "years"}
                </span>
              </div>
            </div>

            <div className="detail-item full-width">
              <label>Address</label>

              <div className="detail-value">
                <span className="detail-icon">⌖</span>
                <span>{profile.address}</span>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM ACTIONS */}
        <div className="profile-bottom-actions">
          {id && (
            <Link
              to="/doctors"
              className="profile-outline-button"
            >
              ← Back to Doctors
            </Link>
          )}

          <Link
            to={dashboardPath}
            className="profile-dashboard-button"
          >
            Back to Dashboard
          </Link>

          {doctor.id && (
            <Link
              to={`/edit-doctor/${doctor.id}`}
              className="profile-edit-button"
            >
              <span aria-hidden="true">✎</span>
              Edit Doctor
            </Link>
          )}
        </div>

        <footer className="profile-footer">
          <span>✚ Medicare Hospital ERP</span>
          <span>Doctor Management</span>
        </footer>
      </main>
    </div>
  );
}

export default DoctorProfile;
