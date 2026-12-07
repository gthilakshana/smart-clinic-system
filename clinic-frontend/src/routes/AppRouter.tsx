import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { getHomePathForRole, useRoleAccess } from '../hooks/useRoleAccess';
import { AdminAppointmentsPage } from '../pages/admin/AdminAppointmentsPage';
import { AdminAuditLogsPage } from '../pages/admin/AdminAuditLogsPage';
import { AdminBillingPage } from '../pages/admin/AdminBillingPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminDoctorsPage } from '../pages/admin/AdminDoctorsPage';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminPatientsPage } from '../pages/admin/AdminPatientsPage';
import { AccountSettingsPage } from '../pages/common/AccountSettingsPage';
import { DoctorAvailabilityPage } from '../pages/doctor/DoctorAvailabilityPage';
import { DoctorDashboardPage } from '../pages/doctor/DoctorDashboardPage';
import { DoctorPatientsPage } from '../pages/doctor/DoctorPatientsPage';
import { DoctorPrescriptionsPage } from '../pages/doctor/DoctorPrescriptionsPage';
import { BillingPage } from '../pages/patient/BillingPage';
import { BookAppointmentPage } from '../pages/patient/BookAppointmentPage';
import { PatientDashboardPage } from '../pages/patient/PatientDashboardPage';
import { AboutClinicPage } from '../pages/public/AboutClinicPage';
import { ContactPage } from '../pages/public/ContactPage';
import { DoctorsDirectoryPage } from '../pages/public/DoctorsDirectoryPage';
import { LandingPage } from '../pages/public/LandingPage';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { ServicesPage } from '../pages/public/ServicesPage';
import type { Role } from '../types/clinic';

function RoleGuard({
  allowedRoles,
  unauthenticatedRedirect = '/login',
  children,
}: {
  allowedRoles: Role[];
  unauthenticatedRedirect?: string;
  children: ReactNode;
}) {
  const { isAuthenticated, role, hasRole } = useRoleAccess();

  if (!isAuthenticated) {
    return <Navigate to={unauthenticatedRedirect} replace />;
  }

  if (!hasRole(allowedRoles)) {
    return <Navigate to={getHomePathForRole(role)} replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public patient-facing routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/doctors" element={<DoctorsDirectoryPage />} />
        <Route path="/about" element={<AboutClinicPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Dedicated Admin portal routes (isolated from public user login) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <RoleGuard allowedRoles={['ADMIN']} unauthenticatedRedirect="/admin/login">
              <AdminDashboardPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/appointments"
          element={
            <RoleGuard allowedRoles={['ADMIN']} unauthenticatedRedirect="/admin/login">
              <AdminAppointmentsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/doctors"
          element={
            <RoleGuard allowedRoles={['ADMIN']} unauthenticatedRedirect="/admin/login">
              <AdminDoctorsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/patients"
          element={
            <RoleGuard allowedRoles={['ADMIN']} unauthenticatedRedirect="/admin/login">
              <AdminPatientsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/billing"
          element={
            <RoleGuard allowedRoles={['ADMIN']} unauthenticatedRedirect="/admin/login">
              <AdminBillingPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/audit-logs"
          element={
            <RoleGuard allowedRoles={['ADMIN']} unauthenticatedRedirect="/admin/login">
              <AdminAuditLogsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <RoleGuard allowedRoles={['ADMIN']} unauthenticatedRedirect="/admin/login">
              <AccountSettingsPage />
            </RoleGuard>
          }
        />

        {/* Doctor routes */}
        <Route
          path="/doctor/dashboard"
          element={
            <RoleGuard allowedRoles={['DOCTOR']}>
              <DoctorDashboardPage />
            </RoleGuard>
          }
        />
        <Route
          path="/doctor/patients"
          element={
            <RoleGuard allowedRoles={['DOCTOR']}>
              <DoctorPatientsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/doctor/prescriptions"
          element={
            <RoleGuard allowedRoles={['DOCTOR']}>
              <DoctorPrescriptionsPage />
            </RoleGuard>
          }
        />
        <Route
          path="/doctor/availability"
          element={
            <RoleGuard allowedRoles={['DOCTOR']}>
              <DoctorAvailabilityPage />
            </RoleGuard>
          }
        />

        {/* Patient & shared booking/billing routes */}
        <Route
          path="/patient/dashboard"
          element={
            <RoleGuard allowedRoles={['PATIENT']}>
              <PatientDashboardPage />
            </RoleGuard>
          }
        />
        <Route
          path="/appointments/book"
          element={
            <RoleGuard allowedRoles={['PATIENT', 'ADMIN']}>
              <BookAppointmentPage />
            </RoleGuard>
          }
        />
        <Route
          path="/billing"
          element={
            <RoleGuard allowedRoles={['PATIENT', 'ADMIN']}>
              <BillingPage />
            </RoleGuard>
          }
        />
        <Route
          path="/settings"
          element={
            <RoleGuard allowedRoles={['PATIENT', 'DOCTOR']}>
              <AccountSettingsPage />
            </RoleGuard>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
