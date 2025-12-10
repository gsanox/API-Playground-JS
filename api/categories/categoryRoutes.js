const express = require('express');
const router = express.Router();
const {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory
} = require('./categoryController');
const authMiddleware = require('../../auth/authMiddleware');

// --- Rutas de Categorías ---

// GET /api/categories - Obtener todas las categorías (Público)
router.get('/', getAllCategories);

// POST /api/categories - Crear una nueva categoría (Protegido)
router.post('/', authMiddleware, createCategory);

// PUT /api/categories/:id - Actualizar una categoría (Protegido)
router.put('/:id', authMiddleware, updateCategory);

// DELETE /api/categories/:id - Eliminar una categoría (Protegido)
router.delete('/:id', authMiddleware, deleteCategory);


module.exports = router;
