import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";

import PublicLayout from "./layouts/PublicLayout.jsx";
import PatientLayout from "./layouts/PatientLayout.jsx";
import DoctorLayout from "./layouts/DoctorLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LoadingState from "./components/LoadingState.jsx";
import { ROLES } from "./utils/constants.js";

// Public pages - Home is eager for instant first-paint, secondary pages are lazy-loaded
import Home from "./pages/public/Home.jsx";
const About = lazy(() => import("./pages/public/About.jsx"));
const Services = lazy(() => import("./pages/public/Services.jsx"));
const Doctors = lazy(() => import("./pages/public/Doctors.jsx"));
const Contact = lazy(() => import("./pages/public/Contact.jsx"));
const Login = lazy(() => import("./pages/public/Login.jsx"));
const Register = lazy(() => import("./pages/public/Register.jsx"));
const DoctorDetail = lazy(() => import("./pages/public/DoctorDetail.jsx"));

// Patient pages - lazy-loaded chunks
const PatientDashboard = lazy(() => import("./pages/patient/PatientDashboard.jsx"));
const PatientProfile = lazy(() => import("./pages/patient/Profile.jsx"));
const FindDoctors = lazy(() => import("./pages/patient/FindDoctors.jsx"));
const PatientDoctorProfile = lazy(() => import("./pages/patient/DoctorProfile.jsx"));
const BookAppointment = lazy(() => import("./pages/patient/BookAppointment.jsx"));
const AppointmentConfirmation = lazy(() => import("./pages/patient/AppointmentConfirmation.jsx"));
const MyAppointments = lazy(() => import("./pages/patient/MyAppointments.jsx"));
const PatientAppointmentDetails = lazy(() => import("./pages/patient/AppointmentDetails.jsx"));
const PatientMedicalRecords = lazy(() => import("./pages/patient/MedicalRecords.jsx"));
const PatientPrescriptions = lazy(() => import("./pages/patient/Prescriptions.jsx"));
const PatientNotifications = lazy(() => import("./pages/patient/Notifications.jsx"));

// Doctor pages - lazy-loaded chunks
const DoctorDashboard = lazy(() => import("./pages/doctor/DoctorDashboard.jsx"));
const DoctorProfile = lazy(() => import("./pages/doctor/Profile.jsx"));
const AvailabilityManagement = lazy(() => import("./pages/doctor/AvailabilityManagement.jsx"));
const DoctorAppointments = lazy(() => import("./pages/doctor/Appointments.jsx"));
const DoctorAppointmentDetails = lazy(() => import("./pages/doctor/AppointmentDetails.jsx"));
const PatientDetails = lazy(() => import("./pages/doctor/PatientDetails.jsx"));
const Consultation = lazy(() => import("./pages/doctor/Consultation.jsx"));
const DoctorMedicalRecords = lazy(() => import("./pages/doctor/MedicalRecords.jsx"));
const DoctorPrescriptions = lazy(() => import("./pages/doctor/Prescriptions.jsx"));
const DoctorNotifications = lazy(() => import("./pages/doctor/Notifications.jsx"));
const ReportBugs = lazy(() => import("./pages/shared/ReportBugs.jsx"));

// Admin pages - lazy-loaded chunks
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));
const AdminDoctorApprovals = lazy(() => import("./pages/admin/DoctorApprovals.jsx"));
const AdminEnquiries = lazy(() => import("./pages/admin/Enquiries.jsx"));
const AdminReportedBugs = lazy(() => import("./pages/admin/ReportedBugs.jsx"));
const AdminActivityLogs = lazy(() => import("./pages/admin/ActivityLogs.jsx"));
const AdminProfile = lazy(() => import("./pages/admin/AdminProfile.jsx"));

const NotFound = lazy(() => import("./pages/NotFound.jsx"));

/**
 * All routing lives here with on-demand code splitting via React.lazy and Suspense.
 * Patient/doctor sections are wrapped in ProtectedRoute so unauthorized roles
 * are redirected safely.
 */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<LoadingState variant="page" label="Loading page..." />}>
        <Routes>
          {/* Public site */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/doctors/:doctorId" element={<DoctorDetail />} />
          </Route>

          {/* Patient portal */}
          <Route
            element={
              <ProtectedRoute allowedRole={ROLES.PATIENT}>
                <PatientLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/patient/dashboard" element={<PatientDashboard />} />
            <Route path="/patient/profile" element={<PatientProfile />} />
            <Route path="/patient/find-doctors" element={<FindDoctors />} />
            <Route path="/patient/doctors/:doctorId" element={<PatientDoctorProfile />} />
            <Route path="/patient/book/:doctorId" element={<BookAppointment />} />
            <Route
              path="/patient/appointments/confirmation/:appointmentId"
              element={<AppointmentConfirmation />}
            />
            <Route path="/patient/appointments" element={<MyAppointments />} />
            <Route path="/patient/appointments/:appointmentId" element={<PatientAppointmentDetails />} />
            <Route path="/patient/medical-records" element={<PatientMedicalRecords />} />
            <Route path="/patient/prescriptions" element={<PatientPrescriptions />} />
            <Route path="/patient/notifications" element={<PatientNotifications />} />
            <Route path="/patient/report-bugs" element={<ReportBugs />} />
          </Route>

          {/* Doctor portal */}
          <Route
            element={
              <ProtectedRoute allowedRole={ROLES.DOCTOR}>
                <DoctorLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/profile" element={<DoctorProfile />} />
            <Route path="/doctor/availability" element={<AvailabilityManagement />} />
            <Route path="/doctor/appointments" element={<DoctorAppointments />} />
            <Route path="/doctor/appointments/:appointmentId" element={<DoctorAppointmentDetails />} />
            <Route path="/doctor/appointments/:appointmentId/consultation" element={<Consultation />} />
            <Route path="/doctor/patients/:patientId" element={<PatientDetails />} />
            <Route path="/doctor/medical-records" element={<DoctorMedicalRecords />} />
            <Route path="/doctor/prescriptions" element={<DoctorPrescriptions />} />
            <Route path="/doctor/notifications" element={<DoctorNotifications />} />
            <Route path="/doctor/report-bugs" element={<ReportBugs />} />
          </Route>

          {/* Admin portal */}
          <Route
            element={
              <ProtectedRoute allowedRole={ROLES.ADMIN}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/doctor-approvals" element={<AdminDoctorApprovals />} />
            <Route path="/admin/enquiries" element={<AdminEnquiries />} />
            <Route path="/admin/bugs" element={<AdminReportedBugs />} />
            <Route path="/admin/activity-logs" element={<AdminActivityLogs />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </MotionConfig>
  );
}
