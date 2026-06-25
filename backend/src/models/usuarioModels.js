const pool = require('../config/db');
const bcrypt = require('bcrypt');

// POST
const criarUsuario = async (nome, sobrenome, email, senha) => {
    const senhaHash = await bcrypt.hash(senha, 10);
    const query = `
        INSERT INTO usuarios (nome, sobrenome, email, senha)
        VALUES ($1, $2, $3, $4)
        RETURNING id, nome, sobrenome, email, foto_perfil, criado_em;
    `;
    const valores = [nome, sobrenome, email, senhaHash];
    const resultado = await pool.query(query, valores);
    return resultado.rows[0];
};

const buscarPorID = async (id) => {
    const query = `
        SELECT id, nome, sobrenome, email, foto_perfil, criado_em
        FROM usuarios
        WHERE id = $1 AND deletado_em IS NULL
    `;

    const resultado = await pool.query(query, [id]);
    return resultado.rows[0];
};

const listarUsuarios = async (nome, sobrenome) => {
    const valores = [];
    let query = `
        SELECT id, nome, sobrenome, email, foto_perfil, criado_em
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

const atualizarUsuario = async (id ,dados) => {
    const camposPermitidos = ['nome', 'sobrenome', 'email', 'foto_perfil'];
    const campos = [];
    const valores = [];
    let index = 1;

    for (let chave of camposPermitidos) {
        if (dados[chave] !== undefined) {
            campos.push(`${chave} = $${index}`);
            valores.push(dados[chave]);
            index++;
        }
    }

    if (campos.length === 0) return null;

    const query = `
        UPDATE usuarios
        SET ${campos.join(', ')}
        WHERE id = $${index} AND deletado_em IS NULL
        RETURNING id, nome, sobrenome, email, foto_perfil, criado_em;
    `;

    valores.push(id);

    const resultado = await pool.query(query, valores);
    return resultado.rows[0];
}

const deletarUsuario = async (id) => {
    const query = `
        UPDATE usuarios
        SET deletado_em = NOW()
        WHERE id = $1 AND deletado_em IS NULL
        RETURNING id;
    `;
    const resultado = await pool.query(query, [id]);
    return resultado.rows[0];
}

module.exports = { criarUsuario, buscarPorID, listarUsuarios, atualizarUsuario, deletarUsuario }; 
