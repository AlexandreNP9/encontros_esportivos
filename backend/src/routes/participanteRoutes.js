const express = require('express');
const router = express.Router({ mergeParams: true });
const participanteController = require('../controller/participanteController');
const autenticar = require('../middleware/autenticar');

router.post('/', autenticar, participanteController.inscreverParticipante);

module.exports = router;