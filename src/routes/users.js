const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Create
router.post('/', async (req, res) => {
    try {
        const { email, name, role, imacx_id, phone, territory } = req.body;

        const query = `
      INSERT INTO users (email, name, role, imacx_id, phone, territory) 
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
        const values = [email, name, role, imacx_id, phone, territory];

        const result = await db.query(query, values);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read all (supports imacx_id filtering)
router.get('/', async (req, res) => {
    try {
        const { imacx_id } = req.query;
        let query = 'SELECT * FROM users';
        let params = [];

        if (imacx_id) {
            query += ' WHERE imacx_id = $1';
            params.push(imacx_id);
        } else {
            query += ' ORDER BY created_at DESC';
        }

        const result = await db.query(query, params);

        // For single matching by imacx_id
        if (imacx_id && req.query.single === 'true') {
            return res.json(result.rows[0] || null);
        }
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read one
router.get('/:id', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Update
router.put('/:id', async (req, res) => {
    try {
        const fields = req.body;
        let setClause = [];
        let params = [];
        let paramIndex = 1;

        for (const [key, value] of Object.entries(fields)) {
            setClause.push(`"${key}" = $${paramIndex}`);
            params.push(value);
            paramIndex++;
        }
        params.push(req.params.id);

        const query = `UPDATE users SET ${setClause.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
        const result = await db.query(query, params);

        if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Delete
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
