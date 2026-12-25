
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Authentication and dashboards
import Login from "./components/Login";
import Home from "./components/Home";
import AdminDashboard from "./components/AdminDashboard";
import DoctorDashboard from "./components/DoctorDashboard";
import ReceptionDashboard from "./components/ReceptionDashboard";
import PharmacyDashboard from "./components/PharmacyDashboard";
import CreateUser from "./components/CreateUser";
import PasswordVault from "./components/PasswordVault";

// Staff
import StaffDetails from "./components/StaffDetails";
import EditStaff from "./components/EditStaff";

// Department
import AddDepartment from "./components/AddDepartment";
import DepartmentList from "./components/DepartmentList";
import EditDepartment from "./components/EditDepartment";

// Patient
import AddPatient from "./components/AddPatient";
import PatientList from "./components/PatientList";
import EditPatient from "./components/EditPatient";
import AdminPatientList from "./components/AdminPatientList";

// Doctor
import DoctorList from "./components/DoctorList";
import EditDoctor from "./components/EditDoctor";
import DoctorProfile from "./components/DoctorProfile";
import DoctorAppointments from "./components/DoctorAppointments";
import DoctorConsulted from "./components/DoctorConsulted";
import PatientHistory from "./components/PatientHistory";

// Appointment
import AddAppointment from "./components/AddAppointment";
import AppointmentList from "./components/AppointmentList";
import EditAppointment from "./components/EditAppointment";
import AdminAppointmentList from "./components/AdminAppointmentList";
import AdminAddAppointment from "./components/AdminAddAppointment";
import AdminEditAppointment from "./components/AdminEditAppointment";
import AdminBillingList from "./components/AdminBillingList";
import AdminViewBill from "./components/AdminViewBill";

// Prescription
import AddPrescription from "./components/AddPrescription";
import PrescriptionList from "./components/PrescriptionList";
import EditPrescription from "./components/EditPrescription";

// Pharmacy and Billing
import AddMedicine from "./components/AddMedicine";
import MedicineList from "./components/MedicineList";
import EditMedicine from "./components/EditMedicine";
import Billing from "./components/Billing";
import BillDetail from "./components/BillDetail";
import BillList from "./components/BillList";
import AdminBilling from "./components/AdminBilling";
import AdminMedicineList from "./components/AdminMedicineList";
import ReceptionDoctorList from "./components/ReceptionDoctorList";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Login */}
        <Route path="/" element={<Login />} />

        {/* Dashboards */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/reception-dashboard" element={<ReceptionDashboard />} />
        <Route path="/pharmacy-dashboard" element={<PharmacyDashboard />} />

        <Route path="/create-user" element={<CreateUser />} />
        <Route path="/password-vault" element={<PasswordVault />} />

        {/* Staff */}
        <Route path="/staff-details" element={<StaffDetails />} />
        <Route path="/edit-staff/:id" element={<EditStaff />} />

        {/* Home */}
        <Route path="/home" element={<Home />} />

        {/* Department */}
        <Route path="/add-department" element={<AddDepartment />} />
        <Route path="/departments" element={<DepartmentList />} />
        <Route path="/edit-department/:id" element={<EditDepartment />} />

        {/* Patient */}
        <Route path="/add-patient" element={<AddPatient />} />
        <Route path="/patients" element={<PatientList />} />
        <Route path="/edit-patient/:id" element={<EditPatient />} />
        <Route path="/admin-patients" element={<AdminPatientList />} />

        {/* Doctor */}
        <Route path="/doctors" element={<DoctorList />} />
        <Route path="/doctor/:id" element={<DoctorProfile />} />
        <Route path="/edit-doctor/:id" element={<EditDoctor />} />
        <Route path="/doctor-profile" element={<DoctorProfile />} />
        <Route path="/doctor-appointments" element={<DoctorAppointments />} />
        <Route path="/doctor-consulted" element={<DoctorConsulted />} />
        <Route path="/patient-history/:patientId" element={<PatientHistory />} />

        {/* Appointment */}
        <Route path="/add-appointment" element={<AddAppointment />} />
        <Route path="/appointments" element={<AppointmentList />} />
        <Route path="/edit-appointment/:id" element={<EditAppointment />} />

        {/* Admin Appointment */}
        <Route path="/admin-appointments" element={<AdminAppointmentList />} />
        <Route path="/admin-add-appointment" element={<AdminAddAppointment />} />
        <Route path="/admin-edit-appointment/:id"element={<AdminEditAppointment />}/>
        <Route path="/admin-billing-list"element={<AdminBillingList />}/>
        <Route path="/admin-view-bill/:id"element={<AdminViewBill />}/>
        

        {/* Prescription */}
        <Route path="/add-prescription" element={<AddPrescription />} />
        <Route path="/prescriptions" element={<PrescriptionList />} />
        <Route path="/edit-prescription/:id" element={<EditPrescription />} />

        {/* Pharmacy */}
        <Route path="/add-medicine" element={<AddMedicine />} />
        <Route path="/medicines" element={<MedicineList />} />
        <Route path="/edit-medicine/:id" element={<EditMedicine />} />

        {/* Billing */}
        <Route path="/billing" element={<Billing />} />
        <Route path="/billing/:id" element={<BillDetail />} />
        <Route path="/billing-list" element={<BillList />} />

        {/* Admin */}
        <Route path="/admin-billing" element={<AdminBilling />} />
        <Route path="/admin-medicines" element={<AdminMedicineList />} />

        {/* Reception */}
        <Route path="/reception-doctors" element={<ReceptionDoctorList />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
