const { body, validationResult } = require('express-validator');
const db = require('../../database');

// GET /api/articles - Obtener todos los artículos (Público)
const getAllArticles = (req, res) => {
    // JOIN para obtener también el nombre de usuario y de la categoría
    const sql = `
        SELECT a.id, a.title, a.content, a.votes, a.created_at, u.username, c.name AS category_name
        FROM articles a
        JOIN users u ON a.user_id = u.id
        JOIN categories c ON a.category_id = c.id
        ORDER BY a.created_at DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ message: 'Error al obtener los artículos.', error: err.message });
        }
        res.json({ message: 'Artículos obtenidos con éxito.', data: rows });
    });
};

// POST /api/articles - Crear un nuevo artículo (Protegido)
const createArticle = [
    body('title').trim().notEmpty().withMessage('El título es requerido.'),
    body('content').trim().notEmpty().withMessage('El contenido es requerido.'),
    body('category_id').isInt({ gt: 0 }).withMessage('El ID de la categoría debe ser un número válido.'),
    (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { title, content, category_id } = req.body;
        const user_id = req.user.id; // Obtenido del token a través del authMiddleware

        const sql = 'INSERT INTO articles (title, content, category_id, user_id) VALUES (?, ?, ?, ?)';
        db.run(sql, [title, content, category_id, user_id], function (err) {
            if (err) {
                return res.status(500).json({ message: 'Error al crear el artículo.', error: err.message });
            }
            res.status(201).json({ message: 'Artículo creado con éxito.', articleId: this.lastID });
        });
    }
];

// PUT /api/articles/:id - Actualizar un artículo (Protegido)
const updateArticle = [
    body('title').trim().notEmpty().withMessage('El título es requerido.'),
    body('content').trim().notEmpty().withMessage('El contenido es requerido.'),
    body('category_id').isInt({ gt: 0 }).withMessage('El ID de la categoría debe ser un número válido.'),
    (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        
        const { id } = req.params;
        const { title, content, category_id } = req.body;
        const user_id = req.user.id;

        // Primero, verificar que el usuario que actualiza es el dueño del artículo
        const checkSql = 'SELECT user_id FROM articles WHERE id = ?';
        db.get(checkSql, [id], (err, article) => {
            if (err) {
                return res.status(500).json({ message: 'Error al verificar el artículo.', error: err.message });
            }
            if (!article) {
                return res.status(404).json({ message: 'Artículo no encontrado.' });
            }
            if (article.user_id !== user_id) {
                return res.status(403).json({ message: 'Acción no permitida. No eres el autor de este artículo.' });
            }

            // Si todo es correcto, proceder a actualizar
            const updateSql = 'UPDATE articles SET title = ?, content = ?, category_id = ? WHERE id = ?';
            db.run(updateSql, [title, content, category_id, id], function (err) {
                if (err) {
                    return res.status(500).json({ message: 'Error al actualizar el artículo.', error: err.message });
                }
                res.json({ message: 'Artículo actualizado con éxito.' });
            });
        });
    }
];

// DELETE /api/articles/:id - Eliminar un artículo (Protegido)
const deleteArticle = (req, res) => {
    const { id } = req.params;
    const user_id = req.user.id;

     // Verificar que el usuario que elimina es el dueño del artículo
    const checkSql = 'SELECT user_id FROM articles WHERE id = ?';
    db.get(checkSql, [id], (err, article) => {
        if (err) {
            return res.status(500).json({ message: 'Error al verificar el artículo.', error: err.message });
        }
        if (!article) {
            return res.status(404).json({ message: 'Artículo no encontrado.' });
        }
        if (article.user_id !== user_id) {
            return res.status(403).json({ message: 'Acción no permitida. No eres el autor de este artículo.' });
        }

        const deleteSql = 'DELETE FROM articles WHERE id = ?';
        db.run(deleteSql, [id], function (err) {
            if (err) {
                return res.status(500).json({ message: 'Error al eliminar el artículo.', error: err.message });
            }
            res.json({ message: 'Artículo eliminado con éxito.' });
        });
    });
};

// POST /api/articles/:id/vote - Votar por un artículo (Protegido)
const voteArticle = (req, res) => {
    const { id } = req.params;
    const sql = 'UPDATE articles SET votes = votes + 1 WHERE id = ?';

    db.run(sql, [id], function (err) {
        if (err) {
            return res.status(500).json({ message: 'Error al votar por el artículo.', error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ message: 'Artículo no encontrado.' });
        }
        res.json({ message: 'Voto registrado con éxito.' });
    });
};


module.exports = {
    getAllArticles,
    createArticle,
    updateArticle,
    deleteArticle,
    voteArticle
};
