const participanteModel = require('../models/participanteModels');
const eventoModel = require('../models/eventoModels');
const usuarioModel = require('../models/usuarioModels');

const verificarInscricao = async (req, res) => {
    try {
        const { id: evento_id } = req.params;
        const usuario_id = req.usuario.id;

        if (!uuidRegex.test(evento_id)) {
            return res.status(400).json({ mensagem: "ID do evento inválido." });
        }

        const inscrito = await participanteModel.verificarInscricao(evento_id, usuario_id);
        return res.status(200).json({ inscrito });
    } catch (erro) {
        console.error("Erro ao verificar inscrição:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const inscreverParticipante = async (req, res) => {
    try {
        const { id: evento_id } = req.params;
        const usuario_id = req.usuario.id;

        if (!uuidRegex.test(evento_id)) {
            return res.status(400).json({ mensagem: "ID do evento inválido." });
        }

        const evento = await eventoModel.buscarPorID(evento_id);
        if (!evento) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        if (evento.criador_id === usuario_id) {
            return res.status(403).json({ mensagem: "O criador não pode se inscrever no próprio evento." });
        }

        const usuario = await usuarioModel.buscarPorID(usuario_id);
        if (!usuario) {
            return res.status(404).json({ mensagem: "Usuário não encontrado." });
        }

        const totalParticipantes = await participanteModel.contarParticipantes(evento_id);
        if (totalParticipantes >= evento.qtde_pessoas) {
            return res.status(409).json({ mensagem: "Evento já está com o número máximo de participantes." });
        }

        const inscricao = await participanteModel.inscreverParticipante(evento_id, usuario_id);

        return res.status(201).json({
            mensagem: "Inscrição realizada com sucesso.",
            inscricao
        });
    } catch (erro) {
        if (erro.code === '23505') {
            return res.status(409).json({ mensagem: "Usuário já está inscrito neste evento." });
        }
        console.error("Erro ao inscrever participante:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const cancelarInscricao = async (req, res) => {
    try {
        const { id: evento_id } = req.params;
        const usuario_id = req.usuario.id;

        if (!uuidRegex.test(evento_id)) {
            return res.status(400).json({ mensagem: "ID do evento inválido." });
        }

        const evento = await eventoModel.buscarPorID(evento_id);
        if (!evento) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        const inscricaoCancelada = await participanteModel.cancelarInscricao(evento_id, usuario_id);

        if (!inscricaoCancelada) {
            return res.status(404).json({ mensagem: "Inscrição não encontrada." });
        }

        return res.status(204).send();
    } catch (erro) {
        console.error("Erro ao cancelar inscrição:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const listarParticipantes = async (req, res) => {
    try {
        const { id: evento_id } = req.params;

        if (!uuidRegex.test(evento_id)) {
            return res.status(400).json({ mensagem: "ID do evento inválido." });
        }

        const evento = await eventoModel.buscarPorID(evento_id);
        if (!evento) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        const participantes = await participanteModel.listarParticipantes(evento_id);
        const total = participantes.length;
        const vagas = evento.qtde_pessoas;

        return res.status(200).json({
            total_inscritos: total,
            vagas_total: vagas,
            vagas_disponiveis: vagas - total,
            participantes
        });
    } catch (erro) {
        console.error("Erro ao listar participantes:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

const adicionarParticipante = async (req, res) => {
    try {
        const { id: evento_id } = req.params;
        const { usuario_id } = req.body;
        const criador_id = req.usuario.id;

        if (!uuidRegex.test(evento_id) || !uuidRegex.test(usuario_id)) {
            return res.status(400).json({ mensagem: "IDs inválidos." });
        }

        // Verifica se o evento existe e se quem está chamando é o criador
        const evento = await eventoModel.buscarPorID(evento_id);
        if (!evento) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        if (evento.criador_id !== criador_id) {
            return res.status(403).json({ mensagem: "Apenas o criador pode adicionar participantes." });
        }

        // Verifica se o evento está cheio
        const totalParticipantes = await participanteModel.contarParticipantes(evento_id);
        if (totalParticipantes >= evento.qtde_pessoas) {
            return res.status(409).json({ mensagem: "Evento já está com o número máximo de participantes." });
        }

        // Insere o novo participante
        const inscricao = await participanteModel.adicionarParticipante(evento_id, usuario_id);

        return res.status(201).json({
            mensagem: "Participante adicionado com sucesso.",
            inscricao
        });

    } catch (erro) {
        if (erro.code === '23505') {
            return res.status(409).json({ mensagem: "Usuário já está inscrito neste evento." });
        }
        console.error("Erro ao adicionar participante:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

module.exports = { inscreverParticipante, cancelarInscricao, listarParticipantes, adicionarParticipante };