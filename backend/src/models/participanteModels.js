const pool = require('../config/db');

const inscreverParticipante = async (evento_id, usuario_id) => {
    const query = `
        INSERT INTO participantes_evento (evento_id, usuario_id)
        VALUES ($1, $2)
        RETURNING evento_id, usuario_id, inscrito_em;
    `;
    const resultado = await pool.query(query, [evento_id, usuario_id]);
    return resultado.rows[0];
};

const contarParticipantes = async (evento_id) => {
    const query = `
        SELECT COUNT(*) AS total
        FROM participantes_evento
        WHERE evento_id = $1;
    `;
    const resultado = await pool.query(query, [evento_id]);
    return parseInt(resultado.rows[0].total);
};

const cancelarInscricao = async (evento_id, usuario_id) => {
    const query = `
        DELETE FROM participantes_evento
        WHERE evento_id = $1 AND usuario_id = $2
        RETURNING evento_id, usuario_id;
    `;
    const resultado = await pool.query(query, [evento_id, usuario_id]);
    return resultado.rows[0];
};

const verificarInscricao = async (evento_id, usuario_id) => {
    const query = `
        SELECT 1 FROM participantes_evento
        WHERE evento_id = $1 AND usuario_id = $2;
    `;
    const resultado = await pool.query(query, [evento_id, usuario_id]);
    return resultado.rows.length > 0;
};

const listarParticipantes = async (evento_id) => {
    const query = `
        SELECT u.id, u.nome, u.sobrenome, u.foto_perfil
        FROM usuarios u
        JOIN participantes_evento pe ON u.id = pe.usuario_id
        WHERE pe.evento_id = $1 AND u.deletado_em IS NULL
        ORDER BY pe.inscrito_em ASC;
    `;
    const resultado = await pool.query(query, [evento_id]);
    return resultado.rows;
};

const adicionarParticipante = async (evento_id, usuario_id) => {
    const query = `
        INSERT INTO participantes_evento (evento_id, usuario_id)
        VALUES ($1, $2)
        RETURNING evento_id, usuario_id, inscrito_em;
    `;
    const resultado = await pool.query(query, [evento_id, usuario_id]);
    return resultado.rows[0];
};

module.exports = { inscreverParticipante, contarParticipantes, cancelarInscricao, listarParticipantes, adicionarParticipante };