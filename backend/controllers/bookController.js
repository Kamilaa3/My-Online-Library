const db = require('../db');

exports.createBook = async (req, res) => {
    const userId = req.user.id; 
    const { title, author, genre, status } = req.body;

    if (!title) {
        return res.status(400).json({ msg: 'Book title is required' });
    }
 //Default
    const bookStatus = status || 'to-read'; 

    try {
        const query = 'INSERT INTO books (user_id, title, author, genre, status) VALUES (?, ?, ?, ?, ?)';
        const [result] = await db.query(query, [userId, title, author, genre, bookStatus]);
        
        res.status(201).json({ msg: 'Book added successfully', bookId: result.insertId });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

//Get User's Books (GET /api/books)
exports.getBooks = async (req, res) => {
    // Get books associated with the logged-in user
    const userId = req.user.id;

    try {
        const query = 'SELECT * FROM books WHERE user_id = ? ORDER BY title ASC';
        const [books] = await db.query(query, [userId]);
        
        res.json(books);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

//Update Book (PUT /api/books/:id)
exports.updateBook = async (req, res) => {
    const userId = req.user.id;
    const bookId = req.params.id;
    const { title, author, genre, status } = req.body;

    try {
        // 1. Check if the book exists AND belongs to the user
        const [check] = await db.query('SELECT user_id FROM books WHERE id = ?', [bookId]);

        if (check.length === 0) {
            return res.status(404).json({ msg: 'Book not found' });
        }
        if (check[0].user_id !== userId) {
            return res.status(403).json({ msg: 'Authorization denied: Book does not belong to you' });
        }

        // 2. Perform the update
        const query = 'UPDATE books SET title = ?, author = ?, genre = ?, status = ? WHERE id = ?';
        await db.query(query, [title, author, genre, status, bookId]);
        
        res.json({ msg: 'Book updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

//Delete Book (DELETE /api/books/:id)
exports.deleteBook = async (req, res) => {
    const userId = req.user.id;
    const bookId = req.params.id;

    try {
        // 1. Check if the book exists AND belongs to the user
        const [check] = await db.query('SELECT user_id FROM books WHERE id = ?', [bookId]);

        if (check.length === 0) {
            return res.status(404).json({ msg: 'Book not found' });
        }
        if (check[0].user_id !== userId) {
            return res.status(403).json({ msg: 'Authorization denied: Book does not belong to you' });
        }

        // 2. Perform the deletion
        await db.query('DELETE FROM books WHERE id = ?', [bookId]);
        
        res.json({ msg: 'Book deleted successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};