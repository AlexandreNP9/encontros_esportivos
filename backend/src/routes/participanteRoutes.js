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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensagem:
 *                   type: string
 *                   example: Participante inscrito com sucesso.
 *       400:
 *         description: ID inválido ou usuário já inscrito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro400'
 *       401:
 *         description: Token inválido ou ausente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro401'
 *       404:
 *         description: Evento não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro404'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro500'
 */
router.post('/', autenticar, participanteController.inscreverParticipante);
router.get('/me', autenticar, participanteController.verificarInscricao);


/**
 * @swagger
 * /eventos/{id}/participantes:
 *   delete:
 *     summary: Cancelar inscrição em evento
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
 *         description: ID do evento
 *     responses:
 *       204:
 *         description: Inscrição cancelada com sucesso
 *       400:
 *         description: ID do evento inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro400'
 *       401:
 *         description: Token ausente ou inválido
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensagem:
 *                   type: string
 *                   example: Token de autenticação ausente.
 *       404:
 *         description: Inscrição não encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro404'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro500'
*/
router.delete('/', autenticar, participanteController.cancelarInscricao);


module.exports = router;