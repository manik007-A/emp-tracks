import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';

const App = () => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const ProtectedRoute = ({ children, allowedRole }) => {
        if (!localStorage.getItem('token')) {
            return <Navigate to="/login" />;
        }
        const currentUser = JSON.parse(localStorage.getItem('user'));

        // Strict RBAC: Admin can only see Admin, Employee can only see Employee 
        // (Or Admin can see everything? Prompt says "Admin Dashboard... Employee Dashboard")
        // We'll enforce the specific dashboard for the specific role to avoid confusion
        if (allowedRole && currentUser.role !== allowedRole) {
            // Redirect to their appropriate dashboard
            return <Navigate to={currentUser.role === 'ADMIN' ? '/admin' : '/employee'} />;
        }
        return children;
    };

    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login setUser={setUser} />} />

                <Route path="/admin" element={
                    <ProtectedRoute allowedRole="ADMIN">
                        <AdminDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/employee" element={
                    <ProtectedRoute allowedRole="EMPLOYEE">
                        <EmployeeDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
        </Router>
    );
};

export default App;
