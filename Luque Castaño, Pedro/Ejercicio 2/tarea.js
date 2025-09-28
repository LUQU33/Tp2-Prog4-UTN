import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router()

// Validaciones con express validator
const validarTarea = [
    body('nombre', 'Tarea inválida')
    .isString()
    .isLength({ max: 50 }),
    body('estado').isIn(['completa', 'incompleta'])
]

// Metodos HTTP
router.get('/', async (req, res) => {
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

router.get('/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const [rows] = await db.execute('SELECT * FROM tareas WHERE id=?', [id]);

    if (rows.length === 0){
        return res.status(404).json({ success: false, message: 'Tarea no encontrada :c'})
    }

    res.json({ success: true, data: rows[0]});
});

router.post('/', validarTarea, verificarValidaciones, async (req, res) => {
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

router.put('/:id', validarId, validarTarea, verificarValidaciones, async (req, res) => {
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

router.delete('/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    await db.execute('DELETE FROM tareas WHERE id=?', [id]);
    res.json({ success: true, data: id, message: 'Tarea eliminada exitosamente' })
})

export default router;