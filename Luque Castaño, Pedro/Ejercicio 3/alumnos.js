import express from 'express';
import { db } from './db.js';
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router();

// Validaciones
const validarAlumno = [
    body('nombre').isAlpha("es-ES").isLength({ max: 50 }),
    body('nota1').isFloat({ gt: 0 }),
    body('nota2').isFloat({ gt: 0 }),
    body('nota3').isFloat({ gt: 0 }),
    body('materiaId').isInt({ min: 1 })

]

router.get('/', async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM alumnos');
    res.json({ success: true, data: rows});
})

router.get('/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);

    const [rows] = await db.execute('SELECT * FROM alumnos WHERE id=?', [id]);

    if (rows.length === 0) {
        return res.status(404).json({ success: false, message: "Alumno no encontrado." });
    }

    res.json({ success: true, data: rows[0] });
})

router.post('/', validarAlumno, verificarValidaciones, async (req, res) => {
    const { nombre, nota1, nota2, nota3, materiaId } = req.body;

    // Verificamos si ya existe
    const [existe] = await db.execute(
        'SELECT * FROM alumnos WHERE nombre=? AND materia_id=?',
        [nombre, materiaId]
    );

    if (existe.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Ya existe un alumno con ese nombre en esa materia.'
        })
    }

    const [result] = await db.execute(
        'INSERT INTO alumnos (nombre, nota1, nota2, nota3, materia_id) VALUES (?,?,?,?,?)', [nombre, nota1, nota2, nota3, materiaId]
    );
    res.status(201).json({
        success:true,
        data: { id: result.insertId, nombre, nota1, nota2, nota3, materiaId },
        message: 'Alumno creado con exito :)'
    });
});

router.put('/:id', validarId, validarAlumno, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const { nombre, nota1, nota2, nota3, materiaId } = req.body;

    // Verificamos si ya existe
    const [existe] = await db.execute(
        'SELECT * FROM alumnos WHERE nombre=? AND materia_id=? AND id<>?',
        [nombre, materiaId, id]
    );
    if (existe.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Ya existe otro alumno con ese nombre en esta materia.'
        });
    }

    await db.execute(
        'UPDATE alumnos SET nombre=?, nota1=?, nota2=?, nota3=?, materia_id=? WHERE id=?',
        [nombre, nota1, nota2, nota3, materiaId, id]
    );

    res.json({
        success: true,
        data: { nombre, nota1, nota2, nota3, materiaId},
        message: 'Alumno modificado exitosamente.'
    });
});

router.delete('/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    await db.execute('DELETE FROM alumnos WHERE id=?', [id]);
    res.json({ success: true, data: id, message: 'Alumno eliminado exitosamente.'});
});

export default router;