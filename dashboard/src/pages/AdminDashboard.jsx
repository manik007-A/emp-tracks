import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminDashboard = () => {
    const [summary, setSummary] = useState(null);
    const [employees, setEmployees] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            try {
                const res = await axios.get('http://localhost:3000/stats/admin/dashboard', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSummary(res.data.org_summary);
                setEmployees(res.data.employees);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    const logout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    if (!summary) return <div>Loading...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h1>Admin Dashboard - Organization View</h1>
                <button onClick={logout}>Logout</button>
            </div>

            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <div style={{ padding: '20px', background: '#f0f2f5', borderRadius: '8px' }}>
                    <h3>Active Users Today</h3>
                    <p style={{ fontSize: '2em' }}>{summary.active_users}</p>
                </div>
                <div style={{ padding: '20px', background: '#e6fffa', borderRadius: '8px' }}>
                    <h3>Total Working Hours (Org)</h3>
                    <p style={{ fontSize: '2em' }}>{(summary.total_working_seconds / 3600).toFixed(1)} hrs</p>
                </div>
            </div>

            <h3>Employee Status (Today)</h3>
            <table border="1" cellPadding="5" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th>Email</th>
                        <th>Working Hours</th>
                        <th>Idle Hours</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {employees.map((emp) => (
                        <tr key={emp.id}>
                            <td>{emp.email}</td>
                            <td>{((emp.total_working_seconds || 0) / 3600).toFixed(2)}</td>
                            <td>{((emp.total_idle_seconds || 0) / 3600).toFixed(2)}</td>
                            <td>{(emp.total_working_seconds > 0) ? 'Active' : 'Offline'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminDashboard;
