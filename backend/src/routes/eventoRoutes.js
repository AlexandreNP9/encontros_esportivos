const express = require('express');
const router = express.Router();
const eventoController = require('../controller/eventoController');
const autenticar = require('../middleware/autenticar');

/**
 * @swagger
 * /eventos:
 *   post:
 *     summary: Criar um novo evento
 *     tags: [Eventos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventoInput'
 *     responses:
 *       201:
 *         description: Evento criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensagem:
 *                   type: string
 *                   example: Evento criado com sucesso.
 *                 evento:
 *                   $ref: '#/components/schemas/Evento'
 *       400:
 *         description: Campos obrigatórios ausentes ou inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro400'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro500'
 */
router.post('/', autenticar, eventoController.criarEvento);

/**
 * @swagger
 * /eventos:
 *   get:
 *     summary: Listar eventos ou filtrar por esporte/localidade
 *     tags: [Eventos]
 *     parameters:
 *       - in: query
 *         name: esporte
 *         schema:
 *           type: string
 *         description: Filtrar por esporte
 *       - in: query
 *         name: localidade
 *         schema:
 *           type: string
 *         description: Filtrar por localidade
 *     responses:
 *       200:
 *         description: Lista de eventos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 eventos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Evento'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro500'
 */
router.get('/', eventoController.listarEventos); 


/**
 * @swagger
 * /eventos/criados:
 *   get:
 *     summary: Listar eventos criados pelo usuário autenticado
 *     tags: [Eventos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de eventos criados pelo usuário
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 eventos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Evento'
 *       401:
 *         description: Token ausente ou inválido
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro500'
 */
router.get('/criados', autenticar, eventoController.listarEventosCriados);

/**
 * @swagger
 * /eventos/participando:
 *   get:
 *     summary: Listar eventos em que o usuário autenticado está inscrito
 *     tags: [Eventos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de eventos em que o usuário participa
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 eventos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Evento'
 *       401:
 *         description: Token ausente ou inválido
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro500'
 */
router.get('/participando', autenticar, eventoController.listarEventosParticipando);

/**
 * @swagger
 * /eventos/{id}:
 *   get:
 *     summary: Buscar evento por ID
 *     tags: [Eventos]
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
 *         description: Dados do evento
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 evento:
 *                   $ref: '#/components/schemas/Evento'
 *       400:
 *         description: ID inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro400'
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
router.get('/:id', eventoController.buscarEventoPorID);

/**
 * @swagger
 * /eventos/{id}/placar:
 *   patch:
 *     summary: Registrar placar do evento (apenas criador, após o evento)
 *     tags: [Eventos]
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
 *             required: [placar_time_a, placar_time_b]
 *             properties:
 *               placar_time_a:
 *                 type: integer
 *                 example: 3
 *               placar_time_b:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Placar registrado com sucesso
 *       400:
 *         description: Campos inválidos ou evento ainda não ocorreu
 *       403:
 *         description: Apenas o criador pode registrar o placar
 *       404:
 *         description: Evento não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.patch('/:id/placar', autenticar, eventoController.registrarPlacar);

/**
 * @swagger
 * /eventos/{id}:
 *   patch:
 *     summary: Atualizar dados do evento
 *     tags: [Eventos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do evento
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventoInput'
 *     responses:
 *       200:
 *         description: Evento atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensagem:
 *                   type: string
 *                   example: Evento atualizado com sucesso
 *                 evento:
 *                   $ref: '#/components/schemas/Evento'
 *       400:
 *         description: ID inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro400'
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
router.patch('/:id', autenticar, eventoController.atualizarEvento);

/**
 * @swagger
 * /eventos/{id}:
 *   delete:
 *     summary: Deletar evento
 *     tags: [Eventos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do evento
 *     responses:
 *       200:
 *         description: Evento deletado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensagem:
 *                   type: string
 *                   example: Evento deletado com sucesso.
 *       400:
 *         description: ID inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro400'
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
router.delete('/:id', autenticar, eventoController.deletarEvento);

module.exports = router;