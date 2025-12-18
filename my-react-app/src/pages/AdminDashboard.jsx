import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AiQueryAgent from '../components/AiQueryAgent';
import './AdminDashboard.css';

const API_URL = 'http://localhost:5000/api/admin';

function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [allBooks, setAllBooks] = useState([]);
    const [activeTab, setActiveTab] = useState('users');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { logout } = useAuth(); 

    // NEW: Filter States
    const [filterGenre, setFilterGenre] = useState('ALL');
    const [filterStatus, setFilterStatus] = useState('ALL');

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const usersRes = await axios.get(`${API_URL}/users`);
            setUsers(usersRes.data);

            const booksRes = await axios.get(`${API_URL}/books`);
            setAllBooks(booksRes.data);
        } catch (err) {
            console.error('Admin Fetch Failed:', err.response ? err.response.data.msg : err.message);
            setError(err.response?.status === 403 ? 'Access Denied. Not an Admin.' : 'Failed to load data.');
            if (err.response?.status === 401) logout();
        } finally {
            setLoading(false);
        }
    }, [logout]);

    useEffect(() => { fetchData(); }, [fetchData]);

    // Generate unique lists for the dropdowns
    const genres = useMemo(() => {
        const unique = [...new Set(allBooks.map(b => (b.genre || 'N/A').toUpperCase()))];
        return ['ALL', ...unique.sort()];
    }, [allBooks]);

    const statuses = useMemo(() => {
        const unique = [...new Set(allBooks.map(b => (b.status || 'N/A').toUpperCase()))];
        return ['ALL', ...unique.sort()];
    }, [allBooks]);

    //Filter the books based on both selections
    const filteredBooks = useMemo(() => {
        return allBooks.filter(book => {
            const matchGenre = filterGenre === 'ALL' || (book.genre || 'N/A').toUpperCase() === filterGenre;
            const matchStatus = filterStatus === 'ALL' || (book.status || 'N/A').toUpperCase() === filterStatus;
            return matchGenre && matchStatus;
        });
    }, [allBooks, filterGenre, filterStatus]);

    const handleDeleteUser = async (userId) => {
        if (!window.confirm(`Delete User ID ${userId}? This will delete all their books.`)) return;
        try {
            await axios.delete(`${API_URL}/users/${userId}`);
            fetchData();
        } catch (err) {
            setError('Failed to delete user.');
        }
    };

    if (loading) return <p className="loading-msg">Loading Admin Dashboard...</p>;
    if (error) return <p className="error-msg">{error}</p>;

    return (
        <div className="admin-dashboard">
            <h1>Admin Dashboard</h1>
            
            <div className="tabs">
                <button className={activeTab==='users'?'active':''} onClick={()=>setActiveTab('users')}>All Users</button>
                <button className={activeTab==='books'?'active':''} onClick={()=>setActiveTab('books')}>All Books</button>
                <button className={activeTab==='ai'?'active':''} onClick={()=>setActiveTab('ai')}>AI Agent</button>
            </div>

            {activeTab==='users' && (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <span className={user.role==='admin'?'user-role-admin':'user-role-user'}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td>
                                        <button 
                                            onClick={()=>handleDeleteUser(user.id)}
                                            disabled={user.role==='admin'}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab==='books' && (
                <div className="admin-books-section">
                    <div className="admin-filters">
                        <div className="filter-group">
                            <label>Genre:</label>
                            <select value={filterGenre} onChange={(e)=>setFilterGenre(e.target.value)}>
                                {genres.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Status:</label>
                            <select value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value)}>
                                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <button className="reset-btn" onClick={() => {setFilterGenre('ALL'); setFilterStatus('ALL');}}>
                            Reset
                        </button>
                    </div>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Owner</th>
                                    <th>Genre</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBooks.map(book=>(
                                    <tr key={book.id}>
                                        <td>{book.title}</td>
                                        <td>{book.user_name} ({book.user_email})</td>
                                        <td>{book.genre}</td>
                                        <td>{book.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredBooks.length === 0 && <p className="no-data">No books match these filters.</p>}
                    </div>
                </div>
            )}

            {activeTab==='ai' && <AiQueryAgent />}
        </div>
    );
}

export default AdminDashboard;
