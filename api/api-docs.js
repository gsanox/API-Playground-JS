"use strict";

const express = require("express");
const app = express();

const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUI = require("swagger-ui-express");

// Swagger documentation
const swaggerOptions = {
    swaggerDefinition: {
        openapi: '3.0.0',
        info: {
            title: 'API Playground JS',
            version: '1.0.0',
            description: 'Esta es una API RESTful creada con Node.js y Express. Sirve como backend de práctica para que los estudiantes de Desarrollo de Aplicaciones Web (DAW) puedan consumir una API real, gestionar la autenticación y realizar operaciones CRUD.',
            contact: {
                name: 'David Torres Herrero',
                url: 'www.linkedin.com/in/davidtorresherrero',
            },
        },
        servers: [
            {
                url: `http://localhost:${process.env.PORT || 3000}`,
                description: 'Development server'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
    },
    apis: ['./api/users/userRoutes.js', './api/categories/categoryRoutes.js', './api/articles/articleRoutes.js'],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use("/", swaggerUI.serve, swaggerUI.setup(swaggerDocs));
module.exports = app;