const pool = require('../config/db');
const bcrypt = require('bcrypt');

// POST
const criarUsuario = async (nome, sobrenome, email, senha) => {
    const senhaHash = await bcrypt.hash(senha, 10);
    const query = `
        INSERT INTO usuarios (nome, sobrenome, email, senha) 
        VALUES ($1, $2, $3, $4) 
        RETURNING id, nome, sobrenome, email, criado_em;
    `;
    const valores = [nome, sobrenome, email, senhaHash];
    const resultado = await pool.query(query, valores);
    return resultado.rows[0];
};

module.exports = { criarUsuario };