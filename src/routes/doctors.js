const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Create
router.post('/', async (req, res) => {
    try {
        const {
            imacx_code, name, specialty, clinic_name, clinic_address,
            city, phone, whatsapp_number, is_selected_by_marketing,
            Territory, "Employee Code": employee_code
        } = req.body;

        const query = `
      INSERT INTO doctors (
        imacx_code, name, specialty, clinic_name, clinic_address, 
        city, phone, whatsapp_number, is_selected_by_marketing,
        "Territory", "Employee Code"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *;
    `;
        const values = [
            imacx_code, name, specialty, clinic_name, clinic_address,
            city, phone, whatsapp_number,
            is_selected_by_marketing !== undefined ? is_selected_by_marketing : true,
            Territory, employee_code
        ];

        const result = await db.query(query, values);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating doctor:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read all (supports filtering by Territory or territories list)
router.get('/', async (req, res) => {
    try {
        const { territory, territories, is_selected_by_marketing } = req.query;
        let query = 'SELECT * FROM doctors WHERE 1=1';
        let params = [];
        let paramIndex = 1;

        if (territory) {
            query += ` AND "Territory" = $${paramIndex}`;
            params.push(territory);
            paramIndex++;
        } else if (territories) {
            const terrList = territories.split(',');
            const placeholders = terrList.map((_, i) => `$${paramIndex + i}`).join(', ');
            query += ` AND "Territory" IN (${placeholders})`;
            params.push(...terrList);
            paramIndex += terrList.length;
        }

        if (is_selected_by_marketing) {
            query += ` AND is_selected_by_marketing = $${paramIndex}`;
            params.push(is_selected_by_marketing === 'true');
            paramIndex++;
        }

        query += ' ORDER BY name ASC';

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error reading doctors:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read one
router.get('/:id', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM doctors WHERE id = $1', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Doctor not found' });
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

        const query = `UPDATE doctors SET ${setClause.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
        const result = await db.query(query, params);

        if (result.rows.length === 0) return res.status(404).json({ error: 'Doctor not found' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Delete
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM doctors WHERE id = $1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Doctor not found' });
        res.json({ message: 'Doctor deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
