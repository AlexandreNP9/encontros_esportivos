const participanteModel = require('../models/participanteModels');
const eventoModel = require('../models/eventoModels');
const usuarioModel = require('../models/usuarioModels');

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const inscreverParticipante = async (req, res) => {
    try {
        const { id: evento_id } = req.params;
        const { usuario_id } = req.body;

        // valida formato dos IDs
        if (!uuidRegex.test(evento_id)) {
            return res.status(400).json({ mensagem: "ID do evento inválido." });
        }

        if (!usuario_id) {
            return res.status(400).json({ mensagem: "usuario_id é obrigatório." });
        }

        if (!uuidRegex.test(usuario_id)) {
            return res.status(400).json({ mensagem: "ID do usuário inválido." });
        }

        // verifica se o evento existe e não está deletado
        const evento = await eventoModel.buscarPorID(evento_id);
        if (!evento) {
            return res.status(404).json({ mensagem: "Evento não encontrado." });
        }

        // verifica se o usuário existe e não está deletado
        const usuario = await usuarioModel.buscarPorID(usuario_id);
        if (!usuario) {
            return res.status(404).json({ mensagem: "Usuário não encontrado." });
        }

        // RN02 — verifica se o evento está cheio
        const totalParticipantes = await participanteModel.contarParticipantes(evento_id);
        if (totalParticipantes >= evento.qtde_pessoas) {
            return res.status(409).json({ mensagem: "Evento já está com o número máximo de participantes." });
        }

        // inscreve o participante
        const inscricao = await participanteModel.inscreverParticipante(evento_id, usuario_id);

        return res.status(201).json({
            mensagem: "Inscrição realizada com sucesso.",
            inscricao
        });
    } catch (erro) {
        // RN01 — usuário já inscrito (violação de primary key)
        if (erro.code === '23505') {
            return res.status(409).json({ mensagem: "Usuário já está inscrito neste evento." });
        }
        console.error("Erro ao inscrever participante:", erro);
        return res.status(500).json({ mensagem: "Erro interno do servidor." });
    }
};

module.exports = { inscreverParticipante };