// src/services/authService.js
import axios from "axios";

const API_URL = "http://localhost:8080/api/auth"; // adjust if different

export const register = async (username, password, role) => {
  return axios.post(`${API_URL}/register`, {
    username,
    password,
    role, // should be "DATAENTRY" or "MANAGER"
  });
};
