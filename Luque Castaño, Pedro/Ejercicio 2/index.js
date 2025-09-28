import express from 'express';
import { conectarDB } from './db.js';
import tareasRouter from './tarea.js';

conectarDB();

const app = express();
const port = 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hola Mundo!');
})

app.use('/tareas', tareasRouter)

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`)
});