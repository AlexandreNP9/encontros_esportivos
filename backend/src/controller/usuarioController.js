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

const buscarUsuarioPorID = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0 || isNaN(Number(id))){
            return res.status(400).json({mensagem: "ID inválido. Deve ser um número inteiro positivo."});
        }

        const usuario = await usuarioModel.buscarPorID(id);

        if (!usuario) {
            return res.status(404).json({ mensagem: "Usuário não encontrado." });
        }

        return res.status(200).json({ usuario });
    } catch (error) {
        console.error("Erro ao buscar usuário: ", error);
        return res.status(500).json({mensagem: "Erro interno do servidor."});
    }
};

const listarUsuarios = async (req, res) => {
    try {
        const { nome, sobrenome}  = req.query;

        const usuarios = await usuarioModel.listarUsuarios(nome, sobrenome);

        return res.status(200).json({ usuarios });
    } catch (error) {
        console.error("Erro ao listar usuários: ", error);
        return res.status(500).json({mensagem: "Erro interno do servidor"});
    }
    
}

const atualizarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const dados = req.body;
        
        if (!Number.isInteger(Number(id)) || Number(id) <= 0 || isNaN(Number(id))){
            return res.status(400).json({mensagem: "ID inválido. Deve ser um número inteiro positivo."});
        }

        if (dados.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(dados.email)) {
                return res.status(400).json({ mensagem: "Formato de e-mail inválido." });
            }
        }
        const camposPermitidos = ['nome', 'sobrenome', 'email'];
        const temCampoValido = camposPermitidos.some(campo => campo in dados);
        if (!temCampoValido) {
            return res.status(400).json({mensagem: "Nenhum campo válido para atualizar."});
        }

        const usuarioAtualizado = await usuarioModel.atualizarUsuario(id, dados);
        if (!usuarioAtualizado) {
            return res.status(404).json({ mensagem: "Usuário não encontrado." });
        }

        return res.status(200).json({
            mensagem: "Usuário atualizado com sucesso.",
            usuario: usuarioAtualizado
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ mensagem: "E-mail já cadastrado." });
        }
        console.error("Erro ao atualizar usuário: ", error);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
}

const deletarUSuario = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0 || isNaN(Number(id))) {
            return res.status(400).json({mensagem: "ID inválido. Deve ser um número inteiro positivo."});
        }

        const usuarioDeletado = await usuarioModel.deletarUsuario(id);
        if (!usuarioDeletado) {
            return res.status(404).json({mensagem: "Usuário não encontrado."});
        }

        return res.status(204).json({mensagem: "Usuário deletado com sucesso."});
    } catch (error) {
        console.error("Erro ao deletar usuário: ", error);
        return res.status(500).json({mensagem: "Erro interno do servidor."});
    }
}

module.exports = { criarUsuario, buscarUsuarioPorID, listarUsuarios , atualizarUsuario, deletarUSuario }; // exportar a função de um módulo para que outros arquivos possam usar.