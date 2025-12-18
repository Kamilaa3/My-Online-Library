import React, { useState, useEffect } from 'react';
import './BookForm.css';

// Reusable component for Add/Edit Book
function BookForm({ currentBook, onSubmit, onCancel }) {
    const initialState = {
        title: '',
        author: '',
        genre: '',
        status: 'to-read',
    };

    const [formData, setFormData] = useState(initialState);

    useEffect(() => {
        if (currentBook) {
            setFormData(currentBook);
        } else {
            setFormData(initialState);
        }
    }, [currentBook]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="book-form">
            <h3>{currentBook ? 'Edit Book' : 'Add New Book'}</h3>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="title"
                    placeholder="Title *"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />

                <input
                    type="text"
                    name="author"
                    placeholder="Author"
                    value={formData.author}
                    onChange={handleChange}
                />

                <input
                    type="text"
                    name="genre"
                    placeholder="Genre"
                    value={formData.genre}
                    onChange={handleChange}
                />

                <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                >
                    <option value="to-read">To Read</option>
                    <option value="reading">Reading</option>
                    <option value="completed">Completed</option>
                </select>

                <div className="book-form-actions">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="btn-cancel"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="btn-submit"
                    >
                        {currentBook ? 'Save Changes' : 'Add Book'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default BookForm;
