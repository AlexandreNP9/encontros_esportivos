const express = require('express');
const router = express.Router(); // rota de requisições até o controller correto.
const usuarioController = require('../controller/usuarioController'); // importa o usuarioController.

router.post('/', usuarioController.criarUsuario); // diz que irá chegar um método HTTP POST no controller do usuário.
router.get('/', usuarioController.listarUsuarios);
router.get('/:id', usuarioController.buscarUsuarioPorID);
router.patch('/:id', usuarioController.atualizarUsuario);
router.delete('/:id', usuarioController.deletarUsuario);

module.exports = router; // em módulo para que seja possível a importação no arquivo principal do servidor.