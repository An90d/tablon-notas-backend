const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();

// Process.env.PORT lo usará Render en producción; localmente usará el 3000
const PORT = process.env.PORT || 3000;

// Middlewares obligatorios
app.use(cors());
app.use(express.json());

// Configuración de la conexión con Supabase usando la variable de entorno
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Endpoint 1: Obtener todas las notas (GET)
app.get('/api/notas', async (req, res) => {
  try {
    const resultado = await pool.query(
      'SELECT * FROM notas ORDER BY fecha_creacion DESC'
    );
    res.json(resultado.rows);
  } catch (error) {
    console.error("Error en GET /api/notas:", error);
    res.status(500).json({
      error: 'Error al consultar las notas en la base de datos'
    });
  }
});

// Endpoint 2: Guardar una nota nueva (POST)
app.post('/api/notas', async (req, res) => {
  const { nombre, mensaje } = req.body;

  if (!nombre || !mensaje) {
    return res.status(400).json({
      error: 'El nombre y el mensaje son campos obligatorios'
    });
  }

  try {
    const query =
      'INSERT INTO notas (nombre, mensaje) VALUES ($1, $2) RETURNING *';
    const valores = [nombre, mensaje];
    const nuevoRegistro = await pool.query(query, valores);

    res.status(201).json(nuevoRegistro.rows[0]);
  } catch (error) {
    console.error("Error en POST /api/notas:", error);
    res.status(500).json({
      error: 'Error al insertar la nota en la base de datos'
    });
  }
});

// Endpoint 3: Actualizar una nota existente (PUT)
app.put('/api/notas/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, mensaje } = req.body;

  if (!nombre || !mensaje) {
    return res.status(400).json({
      error: 'El nombre y el mensaje son obligatorios para actualizar'
    });
  }

  try {
    const query =
      'UPDATE notas SET nombre = $1, mensaje = $2 WHERE id = $3 RETURNING *';
    const valores = [nombre, mensaje, id];

    const resultado = await pool.query(query, valores);

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        error: 'Nota no encontrada'
      });
    }

    res.json(resultado.rows[0]);
  } catch (error) {
    console.error("Error en PUT /api/notas:", error);
    res.status(500).json({
      error: 'Error al actualizar la nota en la base de datos'
    });
  }
});

// Endpoint 4: Eliminar una nota (DELETE)
app.delete('/api/notas/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const query = 'DELETE FROM notas WHERE id = $1 RETURNING *';

    const resultado = await pool.query(query, [id]);

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        error: 'Nota no encontrada'
      });
    }

    res.json({
      mensaje: 'Nota eliminada exitosamente',
      notaEliminada: resultado.rows[0]
    });
  } catch (error) {
    console.error("Error en DELETE /api/notas:", error);
    res.status(500).json({
      error: 'Error al eliminar la nota de la base de datos'
    });
  }
});

// Inicialización del servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo exitosamente en el puerto ${PORT}`);
});