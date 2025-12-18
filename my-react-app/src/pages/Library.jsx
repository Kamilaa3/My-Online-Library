import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import BookForm from '../components/BookForm';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Library.css';

const API_URL = 'http://localhost:5000/api/books';

function Library() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedBookIds, setExpandedBookIds] = useState([]);
    
    // Filters State
    const [selectedGenre, setSelectedGenre] = useState('ALL');
    const [selectedStatus, setSelectedStatus] = useState('ALL');

    const fetchBooks = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(API_URL);
            setBooks(res.data);
        } catch (err) {
            setError('Failed to load books. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);

    // Generate unique genres for the dropdown
    const genres = useMemo(() => {
        const uniqueGenres = [...new Set(books.map(book => (book.genre || 'N/A').toUpperCase()))];
        return ['ALL', ...uniqueGenres.sort()];
    }, [books]);


    const filteredBooks = useMemo(() => {
    return books.filter(book => {
        const bookGenre = (book.genre || 'N/A').toUpperCase().trim();
        const matchesGenre = selectedGenre === 'ALL' || bookGenre === selectedGenre;
        // This makes "TO-READ", "To Read", and "to read" all match "TO-READ"
        const normalize = (str) => str.replace(/[-\s]/g, '').toUpperCase();
        
        const bookStatus = normalize(book.status || '');
        const filterStatus = normalize(selectedStatus);
        
        const matchesStatus = selectedStatus === 'ALL' || bookStatus === filterStatus;

        return matchesGenre && matchesStatus;
    });
}, [books, selectedGenre, selectedStatus]);


    const handleSaveBook = async (formData) => {
        try {
            if (editingBook) {
                await axios.put(`${API_URL}/${editingBook.id}`, formData);
            } else {
                await axios.post(API_URL, formData);
            }
            setIsAdding(false);
            setEditingBook(null);
            fetchBooks();
        } catch (err) {
            setError('Failed to save book.');
        }
    };

    const handleDeleteBook = async (bookId) => {
        if (!window.confirm('Are you sure you want to delete this book?')) return;
        try {
            await axios.delete(`${API_URL}/${bookId}`);
            fetchBooks();
        } catch (err) {
            setError('Failed to delete book.');
        }
    };

    const toggleExpand = (bookId) => {
        setExpandedBookIds(prev =>
            prev.includes(bookId) ? prev.filter(id => id !== bookId) : [...prev, bookId]
        );
    };

    if (loading) return <div className="library-page"><p className="loading-text">Loading your collection...</p></div>;

    return (
        <div className="library-page">
            <div className="library-content">
                <h2 className="section-divider">YOUR COLLECTION</h2>
                
                {/* Filter Toolbar */}
                <div className="filter-container" style={{ display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
                    <div className="filter-wrapper">
                        <label className="filter-label">GENRE FILTER:</label>
                        <select 
                            className="genre-select"
                            value={selectedGenre}
                            onChange={(e) => setSelectedGenre(e.target.value)}
                        >
                            {genres.map(g => (
                                <option key={g} value={g}>{g}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-wrapper">
                        <label className="filter-label">STATUS FILTER:</label>
                        <select 
                            className="genre-select"
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                        >
                            <option value="ALL">ALL STATUSES</option>
                            <option value="To Read">To Read</option>
                            <option value="Reading">Reading</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                </div>

                {error && <p className="error-text">{error}</p>}

                {filteredBooks.length === 0 ? (
                    <p className="empty-msg">No books found matching these filters.</p>
                ) : (
                    <div className="books-grid">
                        {filteredBooks.map((book) => {
                            const isExpanded = expandedBookIds.includes(book.id);
                            return (
                                <div key={book.id} className={`book-card ${isExpanded ? 'active' : ''}`}>
                                    <div className="book-header" onClick={() => toggleExpand(book.id)}>
                                        <h3 className="book-title">{book.title}</h3>
                                        <span className="expand-icon">{isExpanded ? '−' : '+'}</span>
                                    </div>

                                    <div className={`book-details ${isExpanded ? 'expanded' : ''}`}>
                                        <div className="details-inner">
                                            <p><strong>Author:</strong> {book.author || 'Unknown'}</p>
                                            <p><strong>Genre:</strong> {book.genre || 'N/A'}</p>
                                            <p><strong>Status:</strong> <span className={`status-badge ${book.status?.replace(/\s+/g, '-').toLowerCase()}`}>{book.status}</span></p>

                                            <div className="book-buttons">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setEditingBook(book); }} 
                                                    className="edit-button"
                                                >
                                                    EDIT
                                                </button>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteBook(book.id); }} 
                                                    className="delete-button"
                                                >
                                                    DELETE
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {isAdding || editingBook ? (
                    <div className="form-wrapper">
                        <BookForm
                            currentBook={editingBook}
                            onSubmit={handleSaveBook}
                            onCancel={() => { setIsAdding(false); setEditingBook(null); }}
                        />
                    </div>
                ) : (
                    <button className="add-button" onClick={() => setIsAdding(true)}>
                        + ADD NEW BOOK
                    </button>
                )}
            </div>
        </div>
    );
}

export default Library;