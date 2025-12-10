const jwt = require('jsonwebtoken');
const JWT_SECRET = 'un-secreto-muy-secreto-para-daw'; // Debe ser el mismo secreto que en authController

const authMiddleware = (req, res, next) => {
    // Obtener el token del header 'Authorization'
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Acceso denegado. No se proporcionó un token.' });
    }

    try {
        // Verificar el token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Añadir el payload del token (que contiene info del usuario) al objeto request
        req.user = decoded.user;
        
        next(); // El token es válido, continuar a la ruta solicitada
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expirado. Por favor, inicie sesión de nuevo.' });
        }
        res.status(403).json({ message: 'Token no válido.' });
    }
};

module.exports = authMiddleware;
