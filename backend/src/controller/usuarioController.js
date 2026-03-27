const usuarioModel = require('../models/usuarioModels');

const criarUsuario = async(req, res) => { // função principal. O async avisa o Node que terá operações assíncronas . O req serve para tratar requisições.
    try{
        const { nome, sobrenome, email, senha } = req.body; // o corpo de requisição.

        if (!nome || !sobrenome || !email || !senha) { // verificação no cenário de falha.
            return res.status(400).json({
                mensagem: "Erro: Nome, Sobrenome, E-mail e Senha são obrigatórios."
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)){
            return res.status(400).json({ mensagem: "Formato de e-mail inválido."});
        }

        const novoUsuario = await usuarioModel.criarUsuario(nome, sobrenome, email, senha);

        return res.status(201).json({
            mensagem: "Usuário criado com sucesso",
            usuario: novoUsuario
        });
    } catch (erro) {

        if (erro.code === '23505') {
            return res.status(409).json({ mensagem: "E-mail já cadastrado."});
        }

        console.error("Erro ao criar usuário: ", erro);
        return res.status(500).json({
            mensagem: "Erro interno do servidor"
        });
    }
};

module.exports = { criarUsuario }; // exportar a função de um módulo para que outros arquivos possam usar.