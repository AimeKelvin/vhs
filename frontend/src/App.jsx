import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminRentals from "./pages/admin/AdminRentals";
import AdminVehicles from "./pages/admin/AdminVehicles";
import AdminCustomers from "./pages/admin/AdminCustomers";
import CustomerVehicles from "./pages/customer/CustomerVehicles";
import MyRentals from "./pages/customer/MyRentals";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/vehicles"
          element={
            <ProtectedRoute role="admin">
              <AdminVehicles />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/customers"
          element={
            <ProtectedRoute role="admin">
              <AdminCustomers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/rentals"
          element={
            <ProtectedRoute role="admin">
              <AdminRentals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer"
          element={
            <ProtectedRoute role="customer">
              <CustomerVehicles />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/rentals"
          element={
            <ProtectedRoute role="customer">
              <MyRentals />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}
