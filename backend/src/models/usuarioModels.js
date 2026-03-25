const pool = require('../config/db');

// POST
const criar = async (nome, sobrenome, email, senha) => {
    const query = `
        INSERT INTO usuarios (nome, sobrenome, email, senha) 
        VALUES ($1, $2, $3, $4) 
        RETURNING id, nome, sobrenome, email, criado_em;
    `;
    const valores = [nome, sobrenome, email, senha];
    const resultado = await pool.query(query, valores);
    return resultado.rows[0];
};