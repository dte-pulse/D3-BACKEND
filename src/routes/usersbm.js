const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Create
router.post('/', async (req, res) => {
    try {
        const { email, name, role, imacx_id, phone, territory, beterritory } = req.body;

        const query = `
      INSERT INTO usersbm (email, name, role, imacx_id, phone, territory, beterritory) 
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
        const values = [email, name, role || 'BM', imacx_id, phone, territory, beterritory];

        const result = await db.query(query, values);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating usersbm:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read all (supports imacx_id or territory filtering)
router.get('/', async (req, res) => {
    try {
        const { imacx_id, territory } = req.query;
        let query = 'SELECT * FROM usersbm WHERE 1=1';
        let params = [];
        let paramIndex = 1;

        if (imacx_id) {
            query += ` AND imacx_id = $${paramIndex}`;
            params.push(imacx_id);
            paramIndex++;
        }
        if (territory) {
            query += ` AND territory = $${paramIndex}`;
            params.push(territory);
            paramIndex++;
        }

        query += ' ORDER BY id ASC';

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching usersbm:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read one
router.get('/:id', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM usersbm WHERE id = $1', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'BM User not found' });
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

        const query = `UPDATE usersbm SET ${setClause.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
        const result = await db.query(query, params);

        if (result.rows.length === 0) return res.status(404).json({ error: 'BM User not found' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Delete
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM usersbm WHERE id = $1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'BM User not found' });
        res.json({ message: 'BM User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
