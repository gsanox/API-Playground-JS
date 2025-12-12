const express = require('express');
const router = express.Router();

const userRoutes = require('../api/users/userRoutes');
const categoryRoutes = require('../api/categories/categoryRoutes');
const articleRoutes = require('../api/articles/articleRoutes');
const swaggerRoutes = require('../api/api-docs');

// Montar las rutas de cada recurso
router.use('/auth', userRoutes); // Rutas de autenticación
router.use('/categories', categoryRoutes); // Rutas de categorías
router.use('/articles', articleRoutes); // Rutas de artículos
router.use('/api-docs', swaggerRoutes); // Rutas de artículos

module.exports = router;
