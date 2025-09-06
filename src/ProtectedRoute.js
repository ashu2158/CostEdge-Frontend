// src/authpages/ProtectedRoute.js
import React from "react";
import { Navigate } from "react-router-dom";


const ProtectedRoute = ({ element, role, auth }) => {
  if (!auth || !auth.token) return <Navigate to="/login" />; // not logged in
  if (role && auth.role.toUpperCase() !== role.toUpperCase()) return <Navigate to="/login" />; // wrong role
  return element; // authorized
};

export default ProtectedRoute;
