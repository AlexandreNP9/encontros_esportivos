const jwt = require('jsonwebtoken');
const pool = require('../../src/config/db');
const bcrypt = require('bcrypt');

const gerarTokenTeste = async () => {
    const senhaHash = await bcrypt.hash('password123', 10);

    const resultado = await pool.query(`
        INSERT INTO usuarios (nome, sobrenome, email, senha)
        VALUES ($1, $2, $3, $4)
        RETURNING id, email;
    `, [
        'Token',
        'Teste',
        `token_${Math.random()}@email.com`,
        senhaHash
    ]);

    const usuario = resultado.rows[0];

    const token = jwt.sign(
        {
            id: usuario.id,
            email: usuario.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '7d'
        }
    );

    return token;
};

module.exports = { gerarTokenTeste };