const pool = require(('../config/db'));

const buscarUsuarioPorEmail = async (email) => {
    const query = `
        SELECT id, nome, sobrenome, email, senha
        FROM usuarios
        WHERE email = $1 AND deletado_em IS NULL;
    `;

    const resultado = await pool.query(query, [email]);
    return resultado.rows[0];
}

module.exports = { buscarUsuarioPorEmail };