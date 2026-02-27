import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

// GET /api/admin/dashboard — Admin-only page
function Admin() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAdmin = async () => {
            try {
                const res = await api.get('/admin/dashboard');

                if (res.data.success) {
                    setData(res.data);
                } else {
                    setError(res.data.message);
                }
            } catch (err) {
                const status = err.response?.status;

                if (status === 401) {
                    navigate('/login');
                } else if (status === 403) {
                    setError('Access denied. Admin role required.');
                } else {
                    setError(err.response?.data?.message || 'Something went wrong');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchAdmin();
    }, [navigate]);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-2xl mx-auto bg-white rounded shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                    <Link to="/dashboard" className="text-blue-600 hover:underline">
                        ← Back to Dashboard
                    </Link>
                </div>

                {error && (
                    <p className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</p>
                )}

                {data && (
                    <div className="space-y-2">
                        <p><span className="font-medium">Message:</span> {data.message}</p>
                        <p><span className="font-medium">Total Users:</span> {data.data?.totalUsers}</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Admin;
