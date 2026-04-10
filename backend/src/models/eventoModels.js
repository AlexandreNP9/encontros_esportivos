const pool = require('../config/db');

const criarEvento = async (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id) => {
    const query = `
        INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id, criado_em;
    `;
    const valores = [titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id];
    const resultado = await pool.query(query, valores);
    return resultado.rows[0];
};

const buscarPorID = async (id) => {
    const query = `
        SELECT id, titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id, criado_em
        FROM eventos
        WHERE id = $1
    `;
    const resultado = await pool.query(query, [id]);
    return resultado.rows[0];
};

const listarEventos = async (esporte, localidade) => {
    const valores = [];
    let query = `
        SELECT id, titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id, criado_em
        FROM eventos
        WHERE 1=1
    `;

    if (esporte) {
        valores.push(`%${esporte}%`);
        query += ` AND esporte ILIKE $${valores.length}`;
    }

    if (localidade) {
        valores.push(`%${localidade}%`);
        query += ` AND localidade ILIKE $${valores.length}`;
    }

    query += ` ORDER BY dat_hora ASC;`;

    const resultado = await pool.query(query, valores);
    return resultado.rows;
};

const deletarEvento = async (id) => {
    const query = `
        DELETE FROM eventos
        WHERE id = $1
    `;
    await pool.query(query, [id]);
};

const atualizarEvento = async (id, dados) => {
    const campos = [];
    const valores = [];

    let index = 1;

    for (let chave in dados) {
        campos.push(`${chave} = $${index}`);
        valores.push(dados[chave]);
        index++;
    }

    if (campos.length === 0) {
        return null;
    }

    const query = `
        UPDATE eventos
        SET ${campos.join(', ')}
        WHERE id = $${index}
        RETURNING *;
    `;

    valores.push(id);

    const resultado = await pool.query(query, valores);

    return resultado.rows[0];
};

module.exports = {
    criarEvento,
    buscarPorID,
    listarEventos,
    deletarEvento,
    atualizarEvento
};