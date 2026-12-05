const express = require('express');
const router = express.Router();
const pool = require('../config/db'); // Ajusta esta ruta si tu conexión está en otra carpeta (ej. '../db')

// 1. Registrar nueva visita (Público - desde visita.html)
router.post('/', async (req, res) => {
    try {
        const {
            name, phone_code, phone, email,
            visit_date, service, companions,
            neighborhood, notes, privacy_accepted
        } = req.body;

        if (!name || !phone || !visit_date || !service) {
            return res.status(400).json({ error: 'Faltan campos obligatorios' });
        }

        const sql = `
            INSERT INTO first_visits 
            (name, phone_code, phone, email, visit_date, service, companions, neighborhood, notes, privacy_accepted)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
        `;

        const result = await pool.query(sql, [
            name,
            phone_code || '+57',
            phone,
            email || null,
            visit_date,
            service,
            companions || 'Asisto solo(a)',
            neighborhood || null,
            notes || null,
            Boolean(privacy_accepted)
        ]);

        res.status(201).json({ 
            message: 'Primera visita registrada con éxito', 
            data: result.rows[0] 
        });
    } catch (error) {
        console.error('Error al registrar primera visita:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// 2. Listar visitantes registrados (Para el Panel Admin)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM first_visits ORDER BY visit_date ASC, created_at DESC'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener visitas:', error);
        res.status(500).json({ error: 'Error al consultar registros' });
    }
});

// 3. Marcar asistencia / bienvenida completada (Para el Panel Admin)
router.patch('/:id/attended', async (req, res) => {
    try {
        const { attended } = req.body;
        await pool.query('UPDATE first_visits SET attended = $1 WHERE id = $2', [
            Boolean(attended),
            req.params.id
        ]);
        res.json({ message: 'Estado de asistencia actualizado' });
    } catch (error) {
        console.error('Error al actualizar visita:', error);
        res.status(500).json({ error: 'Error al actualizar estado' });
    }
});

// 4. Eliminar registro (Para el Panel Admin)
router.delete('/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM first_visits WHERE id = $1', [req.params.id]);
        res.json({ message: 'Registro eliminado' });
    } catch (error) {
        console.error('Error al eliminar visita:', error);
        res.status(500).json({ error: 'Error al eliminar registro' });
    }
});

module.exports = router;