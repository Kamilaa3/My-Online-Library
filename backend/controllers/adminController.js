const db = require('../db');

exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role FROM users ORDER BY id ASC');
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.getAllBooks = async (req, res) => {
    try {
        const query = `
            SELECT b.*, u.name AS user_name, u.email AS user_email 
            FROM books b
            JOIN users u ON b.user_id = u.id
            ORDER BY b.id ASC`;
        const [books] = await db.query(query);
        res.json(books);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.deleteUser = async (req, res) => {
    const userId = req.params.id;
    try {
        // MySQL FOREIGN KEY constraint ON DELETE CASCADE handles deleting related books automatically
        const [result] = await db.query('DELETE FROM users WHERE id = ?', [userId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ msg: 'User not found' });
        }
        res.json({ msg: `User ID ${userId} deleted successfully` });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};