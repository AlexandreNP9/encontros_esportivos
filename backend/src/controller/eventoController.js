const eventoModel = require('../models/eventoModels');

const criarEvento = async (req, res) => {
    try {
        const { titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id } = req.body;

        if (!titulo || !localidade || !esporte || !qtde_pessoas || !dat_hora || !criador_id) {
            return res.status(400).json({
                mensagem: "Erro: Todos os campos são obrigatórios."
            });
        }

        if (!Number.isInteger(Number(qtde_pessoas)) || Number(qtde_pessoas) <= 0) {
            return res.status(400).json({
                mensagem: "Quantidade de pessoas deve ser um número inteiro positivo."
            });
        }

        const dataEvento = new Date(dat_hora);
        if (isNaN(dataEvento.getTime())) {
            return res.status(400).json({
                mensagem: "Data e hora inválidas."
            });
        }

        const novoEvento = await eventoModel.criarEvento(
            titulo,
            localidade,
            esporte,
            qtde_pessoas,
            dat_hora,
            criador_id
        );

        return res.status(201).json({
            mensagem: "Evento criado com sucesso.",
            evento: novoEvento
        });
    } catch (erro) {
        console.error("Erro ao criar evento:", erro);
        return res.status(500).json({
            mensagem: "Erro interno do servidor."
        });
    }
};

const buscarEventoPorID = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0 || isNaN(Number(id))) {
            return res.status(400).json({
                mensagem: "ID inválido. Deve ser um número inteiro positivo."
            });
        }

        const evento = await eventoModel.buscarPorID(id);

        if (!evento) {
            return res.status(404).json({
                mensagem: "Evento não encontrado."
            });
        }

        return res.status(200).json({ evento });
    } catch (erro) {
        console.error("Erro ao buscar evento:", erro);
        return res.status(500).json({
            mensagem: "Erro interno do servidor."
        });
    }
};

const listarEventos = async (req, res) => {
    try {
        const { esporte, localidade } = req.query;

        const eventos = await eventoModel.listarEventos(esporte, localidade);

        return res.status(200).json({ eventos });
    } catch (erro) {
        console.error("Erro ao listar eventos:", erro);
        return res.status(500).json({
            mensagem: "Erro interno do servidor."
        });
    }
};

const deletarEvento = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0 || isNaN(Number(id))) {
            return res.status(400).json({
                mensagem: "ID inválido. Deve ser um número inteiro positivo."
            });
        }

        const evento = await eventoModel.buscarPorID(id);

        if (!evento) {
            return res.status(404).json({
                mensagem: "Evento não encontrado."
            });
        }

        await eventoModel.deletarEvento(id);

        return res.status(200).json({
            mensagem: "Evento deletado com sucesso."
        });
    } catch (erro) {
        console.error("Erro ao deletar evento:", erro);
        return res.status(500).json({
            mensagem: "Erro interno do servidor."
        });
    }
};

const atualizarEvento = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0 || isNaN(Number(id))) {
            return res.status(400).json({
                mensagem: "ID inválido. Deve ser um número inteiro positivo."
            });
        }
        
        const dados = req.body;

        const eventoAtualizado = await eventoModel.atualizarEvento(id, dados);

        if (!eventoAtualizado) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        return res.status(200).json({
            mensagem: "Evento atualizado com sucesso",
            evento: eventoAtualizado
        });

    } catch (error) {
        console.error("Erro ao atualizar evento:", error);
        return res.status(500).json({ mensagem: "Erro interno do servidor" });
    }
};

module.exports = {
    criarEvento,
    buscarEventoPorID,
    listarEventos,
    deletarEvento,
    atualizarEvento
};