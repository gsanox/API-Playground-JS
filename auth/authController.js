const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');

const JWT_SECRET = 'un-secreto-muy-secreto-para-daw'; // ¡En una app real, esto debería estar en una variable de entorno!

// POST /api/auth/register
const register = [
    // --- Validación ---
    body('username')
        .isLength({ min: 3 }).withMessage('El nombre de usuario debe tener al menos 3 caracteres.'),
    body('password')
        .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres.'),

    // --- Controlador ---
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { username, password } = req.body;

        try {
            // Hashear la contraseña
            const hashedPassword = await bcrypt.hash(password, 10);

            // Guardar usuario en la BD
            const sql = 'INSERT INTO users (username, password) VALUES (?, ?)';
            db.run(sql, [username, hashedPassword], function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE constraint failed')) {
                        return res.status(409).json({ message: 'Error: El nombre de usuario ya existe.' });
                    }
                    return res.status(500).json({ message: 'Error al registrar el usuario.', error: err.message });
                }
                res.status(201).json({ message: 'Usuario registrado con éxito.', userId: this.lastID });
            });

        } catch (error) {
            res.status(500).json({ message: 'Error del servidor.', error: error.message });
        }
    }
];

// POST /api/auth/login
const login = [
    // --- Validación ---
    body('username').notEmpty().withMessage('El nombre de usuario es requerido.'),
    body('password').notEmpty().withMessage('La contraseña es requerida.'),

    // --- Controlador ---
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { username, password } = req.body;

        try {
            // Buscar al usuario
            const sql = 'SELECT * FROM users WHERE username = ?';
            db.get(sql, [username], async (err, user) => {
                if (err) {
                    return res.status(500).json({ message: 'Error en la base de datos.', error: err.message });
                }
                if (!user) {
                    return res.status(401).json({ message: 'Error de autenticación: Usuario no encontrado.' });
                }

                // Comparar contraseñas
                const isMatch = await bcrypt.compare(password, user.password);
                if (!isMatch) {
                    return res.status(401).json({ message: 'Error de autenticación: Contraseña incorrecta.' });
                }

                // Crear y firmar el token JWT
                const payload = { user: { id: user.id, username: user.username } };
                const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

                res.json({
                    message: 'Login exitoso.',
                    token: token
                });
            });

        } catch (error) {
            res.status(500).json({ message: 'Error del servidor.', error: error.message });
        }
    }
];


module.exports = {
    register,
    login
};
