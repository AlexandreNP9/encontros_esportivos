const express = require('express');
const router = express.Router();
const eventoController = require('../controller/eventoController');

router.post('/', eventoController.criarEvento);
router.get('/', eventoController.listarEventos);
router.get('/:id', eventoController.buscarEventoPorID);
router.delete('/:id', eventoController.deletarEvento);
router.patch('/:id', eventoController.atualizarEvento);

module.exports = router;