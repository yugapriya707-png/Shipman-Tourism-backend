import React from 'react';
import { Routes, Route } from 'react-router-dom';

import PublicLayout from '../layouts/PublicLayout';
import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';

// Public Pages
import HomePage from '../pages/public/HomePage';
import VehiclesPage from '../pages/public/VehiclesPage';
import VehicleDetailsPage from '../pages/public/VehicleDetailsPage';
import OffersPage from '../pages/public/OffersPage';
import BookingPage from '../pages/public/BookingPage';
import BookingRulesPage from '../pages/public/BookingRulesPage';
import ContactPage from '../pages/public/ContactPage';
import NotFoundPage from '../pages/public/NotFoundPage';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import AdminLoginPage from '../pages/auth/AdminLoginPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

// Customer Dashboard Pages
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import MyBookingsPage from '../pages/customer/MyBookingsPage';
import BookingDetailPage from '../pages/customer/BookingDetailPage';
import CustomerProfilePage from '../pages/customer/CustomerProfilePage';
import CustomerDocumentsPage from '../pages/customer/CustomerDocumentsPage';
import CustomerPaymentsPage from '../pages/customer/CustomerPaymentsPage';

// Admin Dashboard Pages (16 Sections)
import AdminOverview from '../pages/admin/AdminOverview';
import AdminVehiclesPage from '../pages/admin/AdminVehiclesPage';
import AdminPricingPage from '../pages/admin/AdminPricingPage';
import AdminOffersPage from '../pages/admin/AdminOffersPage';
import AdminCustomersPage from '../pages/admin/AdminCustomersPage';
import AdminBookingsPage from '../pages/admin/AdminBookingsPage';
import AdminPaymentsPage from '../pages/admin/AdminPaymentsPage';
import AdminReceiptsPage from '../pages/admin/AdminReceiptsPage';
import AdminAgreementsPage from '../pages/admin/AdminAgreementsPage';
import AdminRulesPage from '../pages/admin/AdminRulesPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';
import AdminVideosPage from '../pages/admin/AdminVideosPage';
import AdminMessagesPage from '../pages/admin/AdminMessagesPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/vehicles" element={<VehiclesPage defaultType="All" />} />
        <Route path="/bikes" element={<VehiclesPage defaultType="Bike" />} />
        <Route path="/cars" element={<VehiclesPage defaultType="Car" />} />
        <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
        <Route path="/offers" element={<OffersPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/book/:busId" element={<BookingPage />} />
        <Route path="/booking-rules" element={<BookingRulesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Separate Admin Portal Login */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Protected Customer Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute role="customer">
            <CustomerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CustomerDashboard />} />
        <Route path="bookings" element={<MyBookingsPage />} />
        <Route path="bookings/:id" element={<BookingDetailPage />} />
        <Route path="documents" element={<CustomerDocumentsPage />} />
        <Route path="payments" element={<CustomerPaymentsPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
      </Route>

      {/* Protected Admin Dashboard (16 Sections) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="vehicles" element={<AdminVehiclesPage defaultType="All" />} />
        <Route path="bikes" element={<AdminVehiclesPage defaultType="Bike" />} />
        <Route path="cars" element={<AdminVehiclesPage defaultType="Car" />} />
        <Route path="pricing" element={<AdminPricingPage />} />
        <Route path="offers" element={<AdminOffersPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="payments" element={<AdminPaymentsPage />} />
        <Route path="receipts" element={<AdminReceiptsPage />} />
        <Route path="agreements" element={<AdminAgreementsPage />} />
        <Route path="rules" element={<AdminRulesPage />} />
        <Route path="business" element={<AdminSettingsPage section="business" />} />
        <Route path="location" element={<AdminSettingsPage section="location" />} />
        <Route path="videos" element={<AdminVideosPage />} />
        <Route path="content" element={<AdminSettingsPage section="content" />} />
        <Route path="messages" element={<AdminMessagesPage />} />
      </Route>
    </Routes>
  );
}
