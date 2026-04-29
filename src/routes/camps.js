const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Create
router.post('/', async (req, res) => {
    try {
        const {
            user_id, doctor_id, camp_date, consent_form_url, status, total_patients,
            adequate_patients, inadequate_patients, rx_generated,
            "Deksel Nano 60K_": deksel_nano, "Deksel Neo 60K_": deksel_neo,
            deksel_2k_syrup, "Deksel 1K Spray_": deksel_spray,
            "Deksel CD": deksel_cd, "Deksel ND": deksel_nd
        } = req.body;

        const query = `
      INSERT INTO camps (
        user_id, doctor_id, camp_date, consent_form_url, status, total_patients,
        adequate_patients, inadequate_patients, rx_generated,
        "Deksel Nano 60K_", "Deksel Neo 60K_", deksel_2k_syrup,
        "Deksel 1K Spray_", "Deksel CD", "Deksel ND"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *;
    `;
        const values = [
            user_id, doctor_id, camp_date, consent_form_url, status || 'active', total_patients || 0,
            adequate_patients, inadequate_patients, rx_generated,
            deksel_nano, deksel_neo, deksel_2k_syrup, deksel_spray, deksel_cd, deksel_nd
        ];

        const result = await db.query(query, values);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating camp:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read all (supports user_id filter and joins doctors)
router.get('/', async (req, res) => {
    try {
        const { user_id } = req.query;
        let query = `
      SELECT 
        c.*, 
        json_build_object(
          'id', d.id, 'name', d.name, 'clinic_name', d.clinic_name, 
          'city', d.city, 'phone', d.phone, 'whatsapp_number', d.whatsapp_number, 'specialty', d.specialty, 'clinic_address', d.clinic_address
        ) as doctor 
      FROM camps c 
      LEFT JOIN doctors d ON c.doctor_id = d.id
    `;
        let params = [];

        if (user_id) {
            query += ' WHERE c.user_id = $1';
            params.push(user_id);
        }

        query += ' ORDER BY c.camp_date DESC';

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error reading camps:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read one
router.get('/:id', async (req, res) => {
    try {
        const result = await db.query(`
      SELECT 
        c.*, 
        json_build_object(
          'id', d.id, 'name', d.name, 'clinic_name', d.clinic_name, 
          'city', d.city, 'phone', d.phone, 'whatsapp_number', d.whatsapp_number, 'specialty', d.specialty, 'clinic_address', d.clinic_address
        ) as doctors
      FROM camps c
      LEFT JOIN doctors d ON c.doctor_id = d.id
      WHERE c.id = $1
    `, [req.params.id]);

        if (result.rows.length === 0) return res.status(404).json({ error: 'Camp not found' });
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error reading camp:', error);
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

        const query = `UPDATE camps SET ${setClause.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
        const result = await db.query(query, params);

        if (result.rows.length === 0) return res.status(404).json({ error: 'Camp not found' });
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating camp:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Delete
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM camps WHERE id = $1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Camp not found' });
        res.json({ message: 'Camp deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
