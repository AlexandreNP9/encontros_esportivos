const express = require('express');
const cors = require('cors');
const pool = require('./src/config/db'); 
const usuarioRoutes = require('./src/routes/usuarioRoutes');
const eventoRoutes = require('./src/routes/eventoRoutes');

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

app.use('/usuarios', usuarioRoutes);
app.use('/eventos', eventoRoutes);

// O servidor ligando
app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000!");
});

module.exports = app;