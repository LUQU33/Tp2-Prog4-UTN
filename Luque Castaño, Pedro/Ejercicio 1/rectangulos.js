import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router();

// Validaciones
const validarRectangulo = [
    body("base").isFloat({ gt: 0 }),
    body("altura").isFloat({ gt: 0 }),
]

// Metodos HTTP
router.get('/', async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM rectangulos')
    res.json({ success: true, data: rows})
});

router.get('/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const [rows] = await db.execute('SELECT * FROM rectangulos WHERE id=?', [id]);

    if (rows.length === 0){
        return res.status(404).json({ success: false, message: 'Producto no encontrado :('})
    }

    res.json({ success: true, data: rows[0] });
});

router.post('/', validarRectangulo, verificarValidaciones, async (req, res) => {
    const { base, altura } = req.body;
    
    const baseNum = Number(base);
    const alturaNum = Number(altura);

    const perimetro = 2 * (baseNum + alturaNum);
    const superficie = baseNum * alturaNum;

    const [result] = await db.execute('INSERT INTO rectangulos (base, altura, perimetro, superficie) VALUES (?,?,?,?)', [base, altura, perimetro, superficie]
    );
    res.status(201).json({
        success: true, 
        data: { id: result.insertId, base, altura, perimetro, superficie},
        message: 'Producto Creado :)'
    });
});

router.put('/:id', validarId, validarRectangulo, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const { base, altura } = req.body;

    const baseNum = Number(base);
    const alturaNum = Number(altura);

    const perimetro = 2 * (baseNum + alturaNum);
    const superficie = baseNum * alturaNum;

    await db.execute(
        'UPDATE rectangulos SET base=?, altura=?, perimetro=?, superficie=? WHERE id=?', [base, altura, perimetro, superficie, id]
    );
    res.json({
        success: true,
        data: { id, base, altura, perimetro, superficie },
        message: 'Rectangulo actualizado con exito :D'
    });
});

router.delete('/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);

    await db.execute('DELETE FROM rectangulos WHERE id=?', [id]);
    res.json({ success: true, data: id, message: 'Rectangulo eliminado >:)'});
});


export default router;