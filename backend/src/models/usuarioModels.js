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

const buscarPorID = async (id) => {
    const query = `
        SELECT id, nome, sobrenome, criado_em
        FROM usuarios
        WHERE id = $1 AND deletado_em IS NULL
    `;

    const resultado = await pool.query(query, [id]);
    return resultado.rows[0];
};

const listarUsuarios = async (nome, sobrenome) => {
    const valores = [];
    let query = `
        SELECT id, nome, sobrenome, email, criado_em 
        FROM usuarios
        WHERE deletado_em IS NULL
    `;

    if (nome) {
        valores.push(`%${nome}%`);
        query += ` AND nome ILIKE $${valores.length}`;
    }

    if (sobrenome) {
        valores.push(`%${sobrenome}%`);
        query += ` AND sobrenome ILIKE $${valores.length}`;
    }

    query += ` ORDER BY nome ASC;`;

    const resultado = await pool.query(query, valores);
    return resultado.rows;
};

module.exports = { criarUsuario, buscarPorID, listarUsuarios };