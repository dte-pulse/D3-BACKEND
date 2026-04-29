const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Create
router.post('/', async (req, res) => {
    try {
        const {
            camp_id, patient_number, initials, age, gender,
            height_feet, height_inches, height_meters, weight_kg, bmi,
            diabetes, hypertension, hypothyroidism, hyperthyroidism, other_comorbidity,
            section_a_score, section_b_score, total_score, risk_level, questionnaire_responses,
            pcos
        } = req.body;

        const query = `
      INSERT INTO patients (
        camp_id, patient_number, initials, age, gender, 
        height_feet, height_inches, height_meters, weight_kg, bmi,
        diabetes, hypertension, hypothyroidism, hyperthyroidism, other_comorbidity,
        section_a_score, section_b_score, total_score, risk_level, questionnaire_responses,
        pcos
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
      RETURNING *;
    `;
        const values = [
            camp_id, patient_number, initials, age, gender,
            height_feet, height_inches, height_meters, weight_kg, bmi,
            diabetes || false, hypertension || false, hypothyroidism || false, hyperthyroidism || false, other_comorbidity,
            section_a_score, section_b_score, total_score, risk_level, questionnaire_responses || null,
            pcos || false
        ];

        const result = await db.query(query, values);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating patient:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read all (or by camp_id)
router.get('/', async (req, res) => {
    try {
        const { camp_id } = req.query;
        let query = 'SELECT * FROM patients ORDER BY created_at DESC';
        let params = [];

        if (camp_id) {
            query = 'SELECT * FROM patients WHERE camp_id = $1 ORDER BY created_at DESC';
            params = [camp_id];
        }

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Read one
router.get('/:id', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM patients WHERE id = $1', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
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

        const query = `UPDATE patients SET ${setClause.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
        const result = await db.query(query, params);

        if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Delete
router.delete('/:id', async (req, res) => {
    try {
        const result = await db.query('DELETE FROM patients WHERE id = $1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
        res.json({ message: 'Patient deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
