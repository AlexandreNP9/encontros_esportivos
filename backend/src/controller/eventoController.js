const eventoModel = require('../models/eventoModels');

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const criarEvento = async (req, res) => {
    try {
        const { titulo, localidade, esporte, qtde_pessoas, dat_hora} = req.body;
        const criador_id = req.usuario.id;

        if (!titulo || !localidade || !esporte || !qtde_pessoas || !dat_hora) {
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

        if (!uuidRegex.test(criador_id)) {
            return res.status(400).json({
                mensagem: "criador_id inválido."
            });
        }

        const novoEvento = await eventoModel.criarEvento(
            titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id
        );

        return res.status(201).json({
            mensagem: "Evento criado com sucesso.",
            evento: novoEvento
        });
    } catch (erro) {
        if (erro.code === '23503') {
            return res.status(400).json({ mensagem: "Criador não encontrado." });
        }
        console.error("Erro ao criar evento:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const buscarEventoPorID = async (req, res) => {
    try {
        const { id } = req.params;

        if (!uuidRegex.test(id)) {
            return res.status(400).json({ mensagem: "ID inválido." });
        }

        const evento = await eventoModel.buscarPorID(id);

        if (!evento) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        return res.status(200).json({ evento });
    } catch (erro) {
        console.error("Erro ao buscar evento:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const listarEventosCriados = async (req, res) => {
    try {
        const criador_id = req.usuario.id;

        const eventos = await eventoModel.buscarEventosPorCriador(criador_id);

        return res.status(200).json({ eventos });
    } catch (erro) {
        console.error("Erro ao listar eventos criados:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const listarEventos = async (req, res) => {
    try {
        const { esporte, localidade } = req.query;

        const eventos = await eventoModel.listarEventos(esporte, localidade);

        return res.status(200).json({ eventos });
    } catch (erro) {
        console.error("Erro ao listar eventos:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const listarEventosParticipando = async (req, res) => {
    try {
        const usuario_id = req.usuario.id;

        const eventos = await eventoModel.buscarEventosPorParticipante(usuario_id);

        return res.status(200).json({ eventos });
    } catch (erro) {
        console.error("Erro ao listar eventos participando:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const deletarEvento = async (req, res) => {
    try {
        const { id } = req.params;
        const criador_id = req.usuario.id;

        if (!uuidRegex.test(id)) {
            return res.status(400).json({ mensagem: "ID inválido." });
        }

        const evento = await eventoModel.buscarPorID(id);
        if (!evento) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        if (evento.criador_id !== criador_id) {
            return res.status(403).json({ mensagem: "Apenas o criador pode deletar o evento." });
        }

        const eventoDeletado = await eventoModel.deletarEvento(id);
        if (!eventoDeletado) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        return res.status(204).send();
    } catch (erro) {
        console.error("Erro ao deletar evento:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const atualizarEvento = async (req, res) => {
    try {
        const { id } = req.params;
        const dados = req.body;
        const usuario_id = req.usuario.id;

        if (!uuidRegex.test(id)) {
            return res.status(400).json({ mensagem: "ID inválido." });
        }

        const evento = await eventoModel.buscarPorID(id);
        if(!evento){
            return res.status(404).json({mensagem: "Evento não encontrado."});
        }
        if(evento.criador_id !== usuario_id){
            return res.status(403).json({mensagem: "Apenas o criador pode atualizar o evento."});
        }

        const camposPermitidos = ['titulo', 'localidade', 'esporte', 'qtde_pessoas', 'dat_hora'];
        const temCampoValido = camposPermitidos.some(campo => campo in dados);
        if (!temCampoValido) {
            return res.status(400).json({ mensagem: "Nenhum campo válido para atualizar." });
        }

        if (dados.qtde_pessoas !== undefined) {
            if (!Number.isInteger(Number(dados.qtde_pessoas)) || Number(dados.qtde_pessoas) <= 0) {
                return res.status(400).json({
                    mensagem: "Quantidade de pessoas deve ser um número inteiro positivo."
                });
            }
        }

        if (dados.dat_hora !== undefined) {
            const dataEvento = new Date(dados.dat_hora);
            if (isNaN(dataEvento.getTime())) {
                return res.status(400).json({ mensagem: "Data e hora inválidas." });
            }
        }

        const eventoAtualizado = await eventoModel.atualizarEvento(id, dados);

        if (!eventoAtualizado) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        return res.status(200).json({
            mensagem: "Evento atualizado com sucesso.",
            evento: eventoAtualizado
        });
    } catch (erro) {
        console.error("Erro ao atualizar evento:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const registrarPlacar = async (req, res) => {
    try {
        const { id } = req.params;
        const { placar_time_a, placar_time_b } = req.body;
        const usuario_id = req.usuario.id;

        if (!uuidRegex.test(id)) {
            return res.status(400).json({ mensagem: "ID inválido." });
        }

        if (placar_time_a === undefined || placar_time_b === undefined) {
            return res.status(400).json({ mensagem: "Placar do time A e time B são obrigatórios." });
        }

        if (!Number.isInteger(Number(placar_time_a)) || Number(placar_time_a) < 0 ||
            !Number.isInteger(Number(placar_time_b)) || Number(placar_time_b) < 0) {
            return res.status(400).json({ mensagem: "Placar deve ser um número inteiro não negativo." });
        }

        const evento = await eventoModel.buscarPorID(id);
        if (!evento) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        if (evento.criador_id !== usuario_id) {
            return res.status(403).json({ mensagem: "Apenas o criador pode registrar o placar." });
        }
        
        if (new Date(evento.dat_hora) > new Date()) {
            return res.status(400).json({ mensagem: "O placar só pode ser registrado após o evento ter ocorrido." });
        }

        const eventoAtualizado = await eventoModel.registrarPlacar(id, Number(placar_time_a), Number(placar_time_b));

        return res.status(200).json({
            mensagem: "Placar registrado com sucesso.",
            evento: eventoAtualizado
        });
    } catch (erro) {
        console.error("Erro ao registrar placar:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

module.exports = { criarEvento, buscarEventoPorID, listarEventos, deletarEvento, atualizarEvento, listarEventosCriados, listarEventosParticipando, registrarPlacar };