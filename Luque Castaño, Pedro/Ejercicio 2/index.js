import express from 'express';
import mysql from 'mysql2/promise';
import { body, param, query, validationResult } from 'express-validator';

// Conexion a base de datos
const db = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "772312",
    database: process.env.DB_NAME || "sys",
});

const app = express();
const port = 3000;

app.use(express.json());

// Validaciones con express validator
const validarId = param('id').isInt({ min: 1})

const validarTarea = [
    body('nombre', 'Tarea inválida')
    .isString()
    .isLength({ max: 50 }),
    body('estado').isIn(['completa', 'incompleta'])
]

const verificarValidaciones = (req, res, next) => {
    const validacion = validationResult(req);
    if (!validacion.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Falla de validación',
            errores: validacion.array(),
        });
    }
    next();
}

// Metodos HTTP
app.get('/tareas', async (req, res) => {
    const { estado } = req.query;

    let query = 'SELECT * FROM tareas';
    let values = [];

    if (estado) {
        query += ' WHERE estado =?';
        values.push(estado);
    }

    const [rows] = await db.execute(query, values);
    res.json({ success: true, data: rows })
});

app.get('/tareas/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const [rows] = await db.execute('SELECT * FROM tareas WHERE id=?', [id]);

    if (rows.length === 0){
        return res.status(404).json({ success: false, message: 'Tarea no encontrada :c'})
    }

    res.json({ success: true, data: rows[0]});
});

app.post('/tareas', validarTarea, verificarValidaciones, async (req, res) => {
    const { nombre, estado } = req.body;

    // verificamos si ya existe
    const [rows] = await db.execute('SELECT * FROM tareas WHERE nombre=?', [nombre]);
    if (rows.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Ya existe una tarea con ese nombre'
        })
    }

    const [result] = await db.execute('INSERT INTO tareas (nombre, estado) VALUES (?, ?)', [nombre, estado]);

    res.status(201).json({
        success: true,
        data: { id: result.insertId, nombre, estado },
        message: 'Tarea Creada :D'
    })
})

app.put('/tareas/:id', validarId, validarTarea, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const { nombre, estado } = req.body;

    await db.execute(
        'UPDATE tareas SET nombre=?, estado=? WHERE id=?', [nombre, estado, id]
    );
    res.json({
        success: true,
        data: { id, nombre, estado },
        message: 'Tarea actualizada con exito!'
    });
});

app.delete('/tareas/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    await db.execute('DELETE FROM tareas WHERE id=?', [id]);
    res.json({ success: true, data: id, message: 'Tarea eliminada exitosamente' })
})

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`)
});