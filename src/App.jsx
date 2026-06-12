import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import StudentDashboard from './components/StudentDashboard';
import DeanDashboard from './components/DeanDashboard';
import DepartmentDashboard from './components/DepartmentDashboard';
import ERPDashboard from './components/ERPDashboard';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/student-portal" element={<StudentDashboard />} />
        <Route path="/dean-portal" element={<DeanDashboard />} />
        <Route path="/library-desk" element={<DepartmentDashboard role="library" />} />
        <Route path="/it-desk" element={<DepartmentDashboard role="it" />} />
        <Route path="/accounts-desk" element={<DepartmentDashboard role="accounts" />} />
        <Route path="/erp-dashboard" element={<DepartmentDashboard role="erp" />} />
        <Route path="/admin-overview" element={<ERPDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
