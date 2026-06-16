const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const autenticar = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ mensagem: "Token de autenticação ausente." });
    }

    const token = authHeader.split(' ')[1];

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        const resultado = await pool.query(
            'SELECT id FROM usuarios WHERE id = $1 AND deletado_em IS NULL',
            [payload.id]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({ mensagem: "Usuário não encontrado ou inativo." });
        }

        req.usuario = payload;
        next();
    } catch (erro) {
        return res.status(401).json({ mensagem: "Token inválido ou expirado." });
    }
};

module.exports = autenticar;