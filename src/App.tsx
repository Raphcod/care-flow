import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Auth pages
import LoginPage from "@/pages/auth/LoginPage";
import SignupPage from "@/pages/auth/SignupPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import AccessDeniedPage from "@/pages/AccessDeniedPage";

// Dashboard pages
import Index from "@/pages/Index";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import DoctorDashboard from "@/pages/doctor/DoctorDashboard";
import NurseDashboard from "@/pages/nurse/NurseDashboard";
import ReceptionDashboard from "@/pages/reception/ReceptionDashboard";
import LabDashboard from "@/pages/lab/LabDashboard";
import PharmacyDashboard from "@/pages/pharmacy/PharmacyDashboard";
import NotFound from "@/pages/NotFound";

// Admin pages
import UserManagementPage from "@/pages/admin/UserManagementPage";
import SystemConfigPage from "@/pages/admin/SystemConfigPage";
import ReportsPage from "@/pages/admin/ReportsPage";
import AuditLogsPage from "@/pages/admin/AuditLogsPage";

// Reception pages
import PatientRegistrationPage from "@/pages/reception/PatientRegistrationPage";
import AppointmentSchedulingPage from "@/pages/reception/AppointmentSchedulingPage";
import BillingPage from "@/pages/reception/BillingPage";

// Doctor pages
import DoctorAppointmentsPage from "@/pages/doctor/AppointmentsPage";
import PatientRecordsPage from "@/pages/doctor/PatientRecordsPage";
import DoctorLabRequestsPage from "@/pages/doctor/LabRequestsPage";

// Nurse pages
import VitalsPage from "@/pages/nurse/VitalsPage";
import NotesPage from "@/pages/nurse/NotesPage";

// Lab pages
import LabRequestsPage from "@/pages/lab/LabRequestsPage";
import LabResultsPage from "@/pages/lab/LabResultsPage";

// Pharmacy pages
import InventoryPage from "@/pages/pharmacy/InventoryPage";
import DispensingPage from "@/pages/pharmacy/DispensingPage";

// General pages
import ProfilePage from "@/pages/ProfilePage";
import SettingsPage from "@/pages/SettingsPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/access-denied" element={<AccessDeniedPage />} />

            {/* Index - Redirects based on role */}
            <Route path="/" element={<Index />} />

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><UserManagementPage /></ProtectedRoute>} />
            <Route path="/admin/config" element={<ProtectedRoute allowedRoles={['admin']}><SystemConfigPage /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><ReportsPage /></ProtectedRoute>} />
            <Route path="/admin/audit" element={<ProtectedRoute allowedRoles={['admin']}><AuditLogsPage /></ProtectedRoute>} />

            {/* Doctor Routes */}
            <Route path="/doctor" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
            <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAppointmentsPage /></ProtectedRoute>} />
            <Route path="/doctor/patients" element={<ProtectedRoute allowedRoles={['doctor']}><PatientRecordsPage /></ProtectedRoute>} />
            <Route path="/doctor/lab-requests" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorLabRequestsPage /></ProtectedRoute>} />

            {/* Nurse Routes */}
            <Route path="/nurse" element={<ProtectedRoute allowedRoles={['nurse']}><NurseDashboard /></ProtectedRoute>} />
            <Route path="/nurse/vitals" element={<ProtectedRoute allowedRoles={['nurse']}><VitalsPage /></ProtectedRoute>} />
            <Route path="/nurse/notes" element={<ProtectedRoute allowedRoles={['nurse']}><NotesPage /></ProtectedRoute>} />

            {/* Reception Routes */}
            <Route path="/reception" element={<ProtectedRoute allowedRoles={['receptionist']}><ReceptionDashboard /></ProtectedRoute>} />
            <Route path="/reception/register" element={<ProtectedRoute allowedRoles={['receptionist']}><PatientRegistrationPage /></ProtectedRoute>} />
            <Route path="/reception/appointments" element={<ProtectedRoute allowedRoles={['receptionist']}><AppointmentSchedulingPage /></ProtectedRoute>} />
            <Route path="/reception/billing" element={<ProtectedRoute allowedRoles={['receptionist']}><BillingPage /></ProtectedRoute>} />

            {/* Lab Routes */}
            <Route path="/lab" element={<ProtectedRoute allowedRoles={['lab_technician']}><LabDashboard /></ProtectedRoute>} />
            <Route path="/lab/requests" element={<ProtectedRoute allowedRoles={['lab_technician']}><LabRequestsPage /></ProtectedRoute>} />
            <Route path="/lab/results" element={<ProtectedRoute allowedRoles={['lab_technician']}><LabResultsPage /></ProtectedRoute>} />

            {/* Pharmacy Routes */}
            <Route path="/pharmacy" element={<ProtectedRoute allowedRoles={['pharmacist']}><PharmacyDashboard /></ProtectedRoute>} />
            <Route path="/pharmacy/inventory" element={<ProtectedRoute allowedRoles={['pharmacist']}><InventoryPage /></ProtectedRoute>} />
            <Route path="/pharmacy/dispensing" element={<ProtectedRoute allowedRoles={['pharmacist']}><DispensingPage /></ProtectedRoute>} />

            {/* Common Routes (all authenticated users) */}
            <Route path="/profile" element={<ProtectedRoute allowedRoles={['admin', 'doctor', 'nurse', 'receptionist', 'lab_technician', 'pharmacist']}><ProfilePage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute allowedRoles={['admin', 'doctor', 'nurse', 'receptionist', 'lab_technician', 'pharmacist']}><SettingsPage /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
