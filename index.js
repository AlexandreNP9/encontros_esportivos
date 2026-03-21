const express = require('express');
const cors = require('cors');
const pool = require('./src/config/db'); 

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// O servidor ligando
app.listen(3000, () => {
    console.log("🚀 Servidor rodando na porta 3000!");
});