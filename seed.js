const bcrypt = require('bcryptjs');
const db = require('./database');

async function seed() {
    console.log('Iniciando el proceso de sembrado de la base de datos...');

    try {
        // --- Datos de Ejemplo ---

        // 1. Usuarios (con contraseñas hasheadas)
        const users = [
            { username: 'admin_user', password: await bcrypt.hash('admin123', 10), role: 'admin' },
            { username: 'student_user', password: await bcrypt.hash('student123', 10), role: 'user' }
        ];

        // 2. Categorías
        const categories = [
            { name: 'JavaScript Básico' },
            { name: 'Node.js y Express' },
            { name: 'Frontend Frameworks' },
            { name: 'Bases de Datos' },
            { name: 'Buenas Prácticas' }
        ];

        // 3. Artículos (asociados a los usuarios y categorías por su ID)
        // (user_id: 1 -> admin_user, user_id: 2 -> student_user)
        // (category_id: 1 -> JS, 2 -> Node, etc.)
        const articles = [
            { title: 'Introducción a las Variables en JS', content: 'En JavaScript, las variables se declaran con var, let o const...', user_id: 1, category_id: 1, votes: 5 },
            { title: 'Creando un Servidor con Express', content: 'Express es un framework minimalista para Node.js...', user_id: 1, category_id: 2, votes: 12 },
            { title: '¿Qué es una API REST?', content: 'Una API REST define un conjunto de reglas para que los programas se comuniquen...', user_id: 2, category_id: 4, votes: 8 },
            { title: 'Diferencias entre `let` y `const`', content: '`let` permite reasignar la variable, mientras que `const` no...', user_id: 2, category_id: 1, votes: 3 },
            { title: 'Primeros pasos con React', content: 'React es una librería de JavaScript para construir interfaces de usuario...', user_id: 1, category_id: 3, votes: 15 }
        ];

        // --- Inserción en la Base de Datos ---

        db.serialize(() => {
            console.log('Limpiando tablas existentes...');
            db.run('DELETE FROM articles');
            db.run('DELETE FROM categories');
            db.run('DELETE FROM users');
            // Reiniciar contadores de autoincremento
            db.run("DELETE FROM sqlite_sequence WHERE name IN ('articles', 'categories', 'users')");


            console.log('Insertando usuarios...');
            const userStmt = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
            users.forEach(user => userStmt.run(user.username, user.password, user.role));
            userStmt.finalize();

            console.log('Insertando categorías...');
            const categoryStmt = db.prepare('INSERT INTO categories (name) VALUES (?)');
            categories.forEach(cat => categoryStmt.run(cat.name));
            categoryStmt.finalize();

            console.log('Insertando artículos...');
            const articleStmt = db.prepare('INSERT INTO articles (title, content, user_id, category_id, votes) VALUES (?, ?, ?, ?, ?)');
            articles.forEach(art => articleStmt.run(art.title, art.content, art.user_id, art.category_id, art.votes));
            articleStmt.finalize();
            
            console.log('✅ Sembrado completado con éxito.');
        });

    } catch (error) {
        console.error('❌ Error durante el proceso de sembrado:', error);
    } finally {
        // Cerrar la conexión a la base de datos
        db.close((err) => {
            if (err) {
                console.error(err.message);
            }
            console.log('Conexión con la base de datos cerrada.');
        });
    }
}

seed();
