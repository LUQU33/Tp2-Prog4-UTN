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
const validarId = param('id').isInt({ min: 1 })

const validarRectangulo = [
    body("base").isFloat({ gt: 0 }),
    body("altura").isFloat({ gt: 0 }),
]

const verificarValidaciones = (req, res, next) => {
    const validacion = validationResult(req);
    if (!validacion.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Falla de validacion',
            errores: validacion.array(),
        });
    }
    next();
}

// Metodos HTTP
app.get('/rectangulos', async (req, res) => {
    const [rows] = await db.execute('SELECT * FROM rectangulos')
    res.json({ success: true, data: rows})
});

app.get('/rectangulos/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);
    const [rows] = await db.execute('SELECT * FROM rectangulos WHERE id=?', [id]);

    if (rows.length === 0){
        return res.status(404).json({ success: false, message: 'Producto no encontrado :('})
    }

    res.json({ success: true, data: rows[0] });
});

app.post('/rectangulos', validarRectangulo, verificarValidaciones, async (req, res) => {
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

app.put('/rectangulos/:id', validarId, validarRectangulo, verificarValidaciones, async (req, res) => {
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

app.delete('/rectangulos/:id', validarId, verificarValidaciones, async (req, res) => {
    const id = Number(req.params.id);

    await db.execute('DELETE FROM rectangulos WHERE id=?', [id]);
    res.json({ success: true, data: id, message: 'Rectangulo eliminado >:)'});
});

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`)
});