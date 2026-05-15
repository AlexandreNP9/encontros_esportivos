const express = require('express');
const router = express.Router({ mergeParams: true });
const participanteController = require('../controller/participanteController');

router.post('/', participanteController.inscreverParticipante);

module.exports = router;