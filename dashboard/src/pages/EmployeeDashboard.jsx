import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const EmployeeDashboard = () => {
    const [data, setData] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            try {
                const res = await axios.get('http://localhost:3000/stats/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                // Format for Chart
                const formatted = res.data.map(item => ({
                    date: item.date.split('T')[0],
                    workingHours: (item.total_working_seconds / 3600).toFixed(2),
                    idleHours: (item.total_idle_seconds / 3600).toFixed(2)
                }));
                setData(formatted);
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

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h1>My Dashboard</h1>
                <button onClick={logout}>Logout</button>
            </div>

            <h3>Activity Overview (Last 30 Days)</h3>
            <BarChart width={800} height={300} data={data}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="workingHours" fill="#8884d8" name="Working Hours" />
                <Bar dataKey="idleHours" fill="#82ca9d" name="Idle Hours" />
            </BarChart>

            <h3>Daily Logs</h3>
            <table border="1" cellPadding="5" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Working Hours</th>
                        <th>Idle Hours</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, idx) => (
                        <tr key={idx}>
                            <td>{row.date}</td>
                            <td>{row.workingHours}</td>
                            <td>{row.idleHours}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default EmployeeDashboard;
