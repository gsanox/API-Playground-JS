const express = require('express');
const cors = require('cors');
require('./database'); // Conecta a la BD y crea las tablas

const app = express();
const port = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Ruta de bienvenida
app.get('/', (req, res) => {
    res.json({ message: '¡Bienvenido a la API de práctica para DAW!' });
});

// Rutas de la API
const apiRoutes = require('./routes');
app.use('/api', apiRoutes);

// Documentación de la API con Swagger
const swaggerDocs = require('./api/api-docs.js');
app.use('/api-docs', swaggerDocs);

// Middleware para manejar rutas no encontradas (404)
app.use((req, res, next) => {
    res.status(404).json({ message: 'Ruta no encontrada.' });
});

// Middleware para manejar errores generales (500)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Ha ocurrido un error en el servidor.', error: err.message });
});


// Iniciar servidor
app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});
