const { body, validationResult } = require('express-validator');
const db = require('../../database');

// GET /api/categories
// Obtener todas las categorías (Público)
const getAllCategories = (req, res) => {
    const sql = 'SELECT * FROM categories ORDER BY name';
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: 'Error al obtener las categorías.', error: err.message });
        }
        res.json({ message: 'Categorías obtenidas con éxito.', data: rows });
    });
};

// POST /api/categories
// Crear una nueva categoría (Protegido)
const createCategory = [
    body('name').trim().notEmpty().withMessage('El nombre de la categoría es requerido.'),
    (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name } = req.body;
        const sql = 'INSERT INTO categories (name) VALUES (?)';

        db.run(sql, [name], function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(409).json({ message: 'Error: La categoría ya existe.' });
                }
                return res.status(500).json({ message: 'Error al crear la categoría.', error: err.message });
            }
            res.status(201).json({ message: 'Categoría creada con éxito.', categoryId: this.lastID });
        });
    }
];

// PUT /api/categories/:id
// Actualizar una categoría (Protegido)
const updateCategory = [
    body('name').trim().notEmpty().withMessage('El nombre de la categoría es requerido.'),
    (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { id } = req.params;
        const { name } = req.body;
        const sql = 'UPDATE categories SET name = ? WHERE id = ?';

        db.run(sql, [name, id], function (err) {
            if (err) {
                return res.status(500).json({ message: 'Error al actualizar la categoría.', error: err.message });
            }
            if (this.changes === 0) {
                return res.status(404).json({ message: 'Categoría no encontrada.' });
            }
            res.json({ message: 'Categoría actualizada con éxito.' });
        });
    }
];

// DELETE /api/categories/:id
// Eliminar una categoría (Protegido)
const deleteCategory = (req, res) => {
    const { id } = req.params;

    // Opcional: Verificar si la categoría está en uso antes de borrar.
    const checkSql = 'SELECT COUNT(*) AS count FROM articles WHERE category_id = ?';
    db.get(checkSql, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ message: 'Error al verificar la categoría.', error: err.message });
        }
        if (row.count > 0) {
            return res.status(400).json({ message: 'Error: No se puede eliminar la categoría porque tiene artículos asociados.' });
        }

        // Si no está en uso, proceder a eliminar
        const deleteSql = 'DELETE FROM categories WHERE id = ?';
        db.run(deleteSql, [id], function (err) {
            if (err) {
                return res.status(500).json({ message: 'Error al eliminar la categoría.', error: err.message });
            }
            if (this.changes === 0) {
                return res.status(404).json({ message: 'Categoría no encontrada.' });
            }
            res.json({ message: 'Categoría eliminada con éxito.' });
        });
    });
};


module.exports = {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory
};
