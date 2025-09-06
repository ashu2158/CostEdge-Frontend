import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./Dashboard";
import NewProjectForm from "./Pages/NewProjectForm";
import ImportCostForm from "./Pages/ImportCostForm";
import AddMilestoneForm from "./Pages/AddMilestoneForm";
import RFA from "./RFA";
import BomRfa from "./BomRfa";
import Login from "./authpages/Login";
import Register from "./authpages/Register";
import Managerui from "./authpages/Managerui";
import ProtectedRoute from "./ProtectedRoute";

function App() {
  const [auth, setAuth] = useState({
    token: localStorage.getItem("token"),
    role: localStorage.getItem("role"),
    username: localStorage.getItem("username"),
  });

  useEffect(() => {
    if (auth.token) {
      localStorage.setItem("token", auth.token);
      localStorage.setItem("role", auth.role);
      localStorage.setItem("username", auth.username);
    } else {
      localStorage.clear();
    }
  }, [auth]);

  const handleLogout = () => setAuth({ token: null, role: null, username: null });

  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login setAuth={setAuth} />} />
        <Route path="/register" element={<Register />} />

        {/* DataEntry pages */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute element={<Dashboard />} role="DATAENTRY" auth={auth} />}
        />
        <Route
          path="/projectmilestonecost"
          element={<ProtectedRoute element={<NewProjectForm />} role="DATAENTRY" auth={auth} />}
        />
        <Route
          path="/importcostform"
          element={<ProtectedRoute element={<ImportCostForm />} role="DATAENTRY" auth={auth} />}
        />
        <Route
          path="/project/:projectId/:projectName/:projectQuantity/add-milestone"
          element={<ProtectedRoute element={<AddMilestoneForm />} role="DATAENTRY" auth={auth} />}
        />

        {/* Manager pages */}
        <Route
          path="/managerui"
          element={<ProtectedRoute element={<Managerui />} role="MANAGER" auth={auth} />}
        />
        <Route
          path="/rfa"
          element={<ProtectedRoute element={<RFA />} role="MANAGER" auth={auth} />}
        />
        <Route
          path="/bomrfa"
          element={<ProtectedRoute element={<BomRfa />} role="MANAGER" auth={auth} />}
        />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
