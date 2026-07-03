const express = require('express');
const router = express.Router({ mergeParams: true });
const participanteController = require('../controller/participanteController');
const autenticar = require('../middleware/autenticar');

/**
 * @swagger
 * /eventos/{id}/participantes:
 *   post:
 *     summary: Inscrever participante em um evento
 *     tags: [Participantes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: UUID do evento
 *     responses:
 *       201:
 *         description: Participante inscrito com sucesso
 *       400:
 *         description: ID inválido ou usuário já inscrito
 *       401:
 *         description: Token inválido ou ausente
 *       404:
 *         description: Evento não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.post('/', autenticar, participanteController.inscreverParticipante);

/**
 * @swagger
 * /eventos/{id}/participantes/adicionar:
 *   post:
 *     summary: Adicionar participante em um evento (apenas criador)
 *     tags: [Participantes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               usuario_id:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Participante adicionado com sucesso
 *       403:
 *         description: Apenas o criador pode adicionar participantes
 *       409:
 *         description: Usuário já inscrito ou evento cheio
 */
router.post('/adicionar', autenticar, participanteController.adicionarParticipante);

/**
 * @swagger
 * /eventos/{id}/participantes:
 *   get:
 *     summary: Listar participantes de um evento
 *     tags: [Participantes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lista de participantes e informações de vagas
 *       401:
 *         description: Token ausente ou inválido
 *       404:
 *         description: Evento não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.get('/', autenticar, participanteController.listarParticipantes);

/**
 * @swagger
 * /eventos/{id}/participantes:
 *   delete:
 *     summary: Cancelar inscrição no evento
 *     tags: [Participantes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Inscrição cancelada com sucesso
 *       401:
 *         description: Token inválido ou ausente
 *       404:
 *         description: Inscrição não encontrada
 *       500:
 *         description: Erro interno do servidor
 */
router.delete('/', autenticar, participanteController.cancelarInscricao);

module.exports = router;