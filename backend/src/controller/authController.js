const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const authModel = require('../models/authModels');

const login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                mensagem: "E-mail e senha são obrigatórios."
            });
        }

        const usuario = await authModel.buscarUsuarioPorEmail(email);
        if (!usuario) {
            return res.status(401).json({
                mensagem: "Credenciais inválidas."
            });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: "Credenciais inválidas."
            });
        }

        const token = jwt.sign(
            { id: usuario.id, email: usuario.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        return res.status(200).json({
            mensagem: "Login realizado com sucesso.",
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                sobrenome: usuario.sobrenome,
                email: usuario.email
            }
        });
    } catch (erro) {
        console.error("Erro ao realizar login:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const logout = async (req, res) => {
    return res.status(200).json({
        mensagem: "Logout realizado com sucesso."
    });
};

module.exports = { login, logout };