const db = require('../db');
const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const generateSQLFromQuery = async (naturalQuery) => {
    const prompt = `
You are an AI that translates natural language questions into SQL.

Database schema:
- users(id, name, role)
- books(id, title, author, genre, status, user_id)

Rules:
- ONLY generate SELECT queries
- DO NOT modify data
- DO NOT include explanations, text, or comments
- Output ONLY raw SQL

Question:
"${naturalQuery}"
`;

    const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0
    });

    let sql = completion.choices[0].message.content.trim();
    sql = sql.replace(/```sql/i, '').replace(/```/g, '').trim();

    const selectIndex = sql.toLowerCase().indexOf('select');
    if (selectIndex === -1) throw new Error('No SELECT query found');
    sql = sql.slice(selectIndex).trim();

    const forbidden = ['delete', 'update', 'drop', 'insert', 'alter'];
    if (forbidden.some(word => sql.toLowerCase().includes(word))) {
        throw new Error('Unsafe SQL detected');
    }

    return sql;
};

exports.handleAiQuery = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        const { query } = req.query;
        if (!query) return res.status(400).json({ msg: 'Query parameter is required' });

        // Generate safe SQL
        const sql = await generateSQLFromQuery(query);

        // Execute SQL
        const [results] = await db.query(sql);

        // Return SQL and results
        res.json({ sql, results });
    } catch (err) {
        console.error('AI Query Error:', err.message);
        res.status(500).json({ msg: 'Failed to process AI query' });
    }
};