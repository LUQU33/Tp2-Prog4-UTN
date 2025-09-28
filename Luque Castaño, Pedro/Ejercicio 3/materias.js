import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router();

// Validaciones
const validarMaterias = [
    body('nombre').isString().isLength({ max: 50 })
]

// Metodos HTTP
router.get("/", async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM materias');
    res.json({ success: true, data: rows});
});

router.get("/:id", validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const [rows] = await db.execute('SELECT * FROM materias WHERE id=?', [id]);
    if (rows.length === 0) {
        return res.status(404).json({ success: false, message: "Materia no encontrada." });
    }
    res.json({ success: true, data: rows[0] });
});

router.post("/", validarMaterias, verificarValidaciones, async (req, res) => {
    const { nombre } = req.body;
    const [result] = await db.execute(
        'INSERT INTO materias (nombre) VALUES (?)', [nombre]
    );
    res.status(201).json({
        success: true,
        data: { id: result.insertId, nombre },
        message: 'Materia creada con exito :)'
    });
});

router.put("/:id", validarId, validarMaterias, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const { nombre } = req.body;
    await db.execute(
        'UPDATE materias SET nombre=? WHERE id=?', [nombre, id]
    );
    res.json({
        success:true,
        data: { nombre },
        message: 'Materia modificada exitosamente'
    });
});

router.delete("/:id", validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    await db.execute('DELETE FROM materias WHERE id=?', [id]);
    res.json({ success: true, data: id, message: 'Materia eliminada exitosamente.'});
});

export default router;