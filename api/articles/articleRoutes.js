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

/**
 * @swagger
 * /api/articles:
 *   get:
 *     summary: Obtiene todos los artículos
 *     tags: [Articles]
 *     responses:
 *       200:
 *         description: Lista de artículos obtenida con éxito.
 */
router.get('/', getAllArticles);

/**
 * @swagger
 * /api/articles:
 *   post:
 *     summary: Crea un nuevo artículo
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *               - category_id
 *             properties:
 *               title:
 *                 type: string
 *                 example: Un Nuevo Artículo Sobre IA
 *               content:
 *                 type: string
 *                 example: El contenido detallado sobre la inteligencia artificial.
 *               category_id:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Artículo creado con éxito.
 *       400:
 *         description: Datos inválidos.
 *       401:
 *         description: No autorizado.
 */
router.post('/', authMiddleware, createArticle);

/**
 * @swagger
 * /api/articles/{id}:
 *   put:
 *     summary: Actualiza un artículo existente
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del artículo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Título actualizado
 *               content:
 *                 type: string
 *                 example: Contenido actualizado.
 *               category_id:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Artículo actualizado con éxito.
 *       401:
 *         description: No autorizado.
 *       403:
 *         description: No eres el autor del artículo.
 *       404:
 *         description: Artículo no encontrado.
 */
router.put('/:id', authMiddleware, updateArticle);

/**
 * @swagger
 * /api/articles/{id}:
 *   delete:
 *     summary: Elimina un artículo
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del artículo
 *     responses:
 *       200:
 *         description: Artículo eliminado con éxito.
 *       401:
 *         description: No autorizado.
 *       403:
 *         description: No eres el autor del artículo.
 *       404:
 *         description: Artículo no encontrado.
 */
router.delete('/:id', authMiddleware, deleteArticle);

/**
 * @swagger
 * /api/articles/{id}/vote:
 *   post:
 *     summary: Vota por un artículo
 *     tags: [Articles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del artículo
 *     responses:
 *       200:
 *         description: Voto registrado con éxito.
 *       401:
 *         description: No autorizado.
 *       404:
 *         description: Artículo no encontrado.
 */
router.post('/:id/vote', authMiddleware, voteArticle);


module.exports = router;
