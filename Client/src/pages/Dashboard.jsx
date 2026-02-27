import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

// GET /api/user/profile — Shows logged-in user's info
function Dashboard() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/user/profile');

                if (res.data.success) {
                    setUser(res.data.user);
                } else {
                    setError(res.data.message);
                    navigate('/login');
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Not authenticated');
                navigate('/login');
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleLogout = async () => {
        try {
            await api.post('/auth/logout');
            navigate('/login');
        } catch (err) {
            console.error('Logout failed', err);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-2xl mx-auto bg-white rounded shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">Dashboard</h1>
                    <button
                        onClick={handleLogout}
                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                        Logout
                    </button>
                </div>

                {error && (
                    <p className="bg-red-100 text-red-700 p-2 rounded mb-4 text-sm">{error}</p>
                )}

                {user && (
                    <div className="space-y-2">
                        <p><span className="font-medium">Name:</span> {user.name}</p>
                        <p><span className="font-medium">Email:</span> {user.email}</p>
                        <p><span className="font-medium">Role:</span> {user.role}</p>
                        <p><span className="font-medium">Joined:</span> {new Date(user.createdAt).toLocaleDateString()}</p>
                    </div>
                )}

                {user?.role === 'admin' && (
                    <Link
                        to="/admin"
                        className="inline-block mt-6 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                        Go to Admin Panel
                    </Link>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
