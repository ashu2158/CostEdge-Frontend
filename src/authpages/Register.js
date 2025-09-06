import React, { useState } from "react";
import { register } from "../services/authService";
import { Link } from 'react-router-dom';

function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("DATAENTRY");
  const [message, setMessage] = useState("");

  const handleRegister = async (e) => {
  e.preventDefault();
  try {
    console.log("Submitting:", { username, password, role }); // DEBUG
    await register(username, password, role);
    setMessage("User registered successfully!");
  } catch (error) {
    console.error("Registration failed:", error.response?.data || error);
    setMessage("Registration failed: " + (error.response?.data?.message || error.message));
  }
};

  return (
    <div>
      <h2>Register</h2>
      <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="DATAENTRY">Data Entry</option>
          <option value="MANAGER">Manager</option>
        </select>
        <button type="submit">Register</button>
      </form>
      <p>{message}</p>
    </div>
  );
}

export default Register;
