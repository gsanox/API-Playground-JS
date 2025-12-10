const express = require('express');
const router = express.Router();
const {
    getAllArticles,
    createArticle,
    updateArticle,
    deleteArticle,
    voteArticle
} = require('./articleController');
const authMiddleware = require('../../auth/authMiddleware');

// --- Rutas de Artículos ---

// GET /api/articles - Obtener todos los artículos (Público)
router.get('/', getAllArticles);

// POST /api/articles - Crear un nuevo artículo (Protegido)
router.post('/', authMiddleware, createArticle);

// PUT /api/articles/:id - Actualizar un artículo (Protegido)
router.put('/:id', authMiddleware, updateArticle);

// DELETE /api/articles/:id - Eliminar un artículo (Protegido)
router.delete('/:id', authMiddleware, deleteArticle);

// POST /api/articles/:id/vote - Votar por un artículo (Protegido)
router.post('/:id/vote', authMiddleware, voteArticle);


module.exports = router;
