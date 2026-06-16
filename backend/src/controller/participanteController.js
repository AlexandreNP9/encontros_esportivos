const participanteModel = require('../models/participanteModels');
const eventoModel = require('../models/eventoModels');
const usuarioModel = require('../models/usuarioModels');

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

module.exports = { inscreverParticipante };