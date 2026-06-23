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
 *         description: ID do evento
 *     responses:
 *       200:
 *         description: Lista de participantes e informações de vagas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_inscritos:
 *                   type: integer
 *                   example: 5
 *                 vagas_total:
 *                   type: integer
 *                   example: 10
 *                 vagas_disponiveis:
 *                   type: integer
 *                   example: 5
 *                 participantes:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       nome:
 *                         type: string
 *                       sobrenome:
 *                         type: string
 *       401:
 *         description: Token ausente ou inválido
 *       404:
 *         description: Evento não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.get('/', autenticar, participanteController.listarParticipantes);
router.post('/', autenticar, participanteController.inscreverParticipante);
router.delete('/', autenticar, participanteController.cancelarInscricao);


module.exports = router;