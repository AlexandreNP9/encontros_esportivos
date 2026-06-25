const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/config/swagger');
const usuarioRoutes = require('./src/routes/usuarioRoutes');
const eventoRoutes = require('./src/routes/eventoRoutes');
const participanteRoutes = require('./src/routes/participanteRoutes');
const authRoutes = require('./src/routes/authRoutes');
const pool = require('./src/config/db');

const app = express();

pool.query('ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS foto_perfil TEXT DEFAULT NULL;')
  .catch(err => console.error('Erro na migração foto_perfil:', err));

app.use(express.json({ type: ['application/json', 'application/*+json'], limit: '10mb' }));
app.use(cors());

// Swagger UI
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/usuarios', usuarioRoutes);
app.use('/eventos', eventoRoutes);
app.use('/eventos/:id/participantes', participanteRoutes);
app.use('/auth', authRoutes);

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000!");
    console.log("Documentação disponível em http://localhost:3000/api/docs");
});

module.exports = app;