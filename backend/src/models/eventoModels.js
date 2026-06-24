const pool = require('../config/db');

const criarEvento = async (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const eventoResult = await client.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id, criado_em;
        `, [titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id]);

        const novoEvento = eventoResult.rows[0];

        await client.query(
            'INSERT INTO participantes_evento (evento_id, usuario_id) VALUES ($1, $2)',
            [novoEvento.id, criador_id]
        );

        await client.query('COMMIT');
        return novoEvento;
    } catch (erro) {
        await client.query('ROLLBACK');
        throw erro;
    } finally {
        client.release();
    }
};

const buscarPorID = async (id) => {
    const query = `
        SELECT id, titulo, localidade, esporte, qtde_pessoas, dat_hora,
               criador_id, criado_em, placar_time_a, placar_time_b
        FROM eventos
        WHERE id = $1 AND deletado_em IS NULL;
    `;
    const resultado = await pool.query(query, [id]);
    return resultado.rows[0];
};

const listarEventos = async (esporte, localidade) => {
    const valores = [];
    let query = `
        SELECT id, titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id, criado_em
        FROM eventos
        WHERE deletado_em IS NULL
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

const buscarEventosPorCriador = async (criador_id) => {
    const query = `
        SELECT id, titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id, criado_em
        FROM eventos
        WHERE criador_id = $1 AND deletado_em IS NULL
        ORDER BY dat_hora ASC;
    `;
    const resultado = await pool.query(query, [criador_id]);
    return resultado.rows;
};

const deletarEvento = async (id) => {
    const query = `
        UPDATE eventos
        SET deletado_em = NOW()
        WHERE id = $1 AND deletado_em IS NULL
        RETURNING id;
    `;
    const resultado = await pool.query(query, [id]);
    return resultado.rows[0];
};

const buscarEventosPorParticipante = async (usuario_id) => {
    const query = `
        SELECT eventos.id, eventos.titulo, eventos.localidade, eventos.esporte,
               eventos.qtde_pessoas, eventos.dat_hora, eventos.criador_id, eventos.criado_em,
               eventos.placar_time_a, eventos.placar_time_b
        FROM eventos
        JOIN participantes_evento ON eventos.id = participantes_evento.evento_id
        WHERE participantes_evento.usuario_id = $1 AND eventos.deletado_em IS NULL
        ORDER BY eventos.dat_hora DESC;
    `;
    const resultado = await pool.query(query, [usuario_id]);
    return resultado.rows;
};

const atualizarEvento = async (id, dados) => {
    const camposPermitidos = ['titulo', 'localidade', 'esporte', 'qtde_pessoas', 'dat_hora'];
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
        UPDATE eventos
        SET ${campos.join(', ')}
        WHERE id = $${index} AND deletado_em IS NULL
        RETURNING id, titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id, criado_em;
    `;

    valores.push(id);

    const resultado = await pool.query(query, valores);
    return resultado.rows[0];
};

const registrarPlacar = async (id, placar_time_a, placar_time_b) => {
    const query = `
        UPDATE eventos
        SET placar_time_a = $1, placar_time_b = $2
        WHERE id = $3 AND deletado_em IS NULL
        RETURNING id, titulo, placar_time_a, placar_time_b, dat_hora;
    `;
    const resultado = await pool.query(query, [placar_time_a, placar_time_b, id]);
    return resultado.rows[0];
};

module.exports = { criarEvento, buscarPorID, listarEventos, atualizarEvento, deletarEvento, buscarEventosPorCriador, buscarEventosPorParticipante, registrarPlacar };