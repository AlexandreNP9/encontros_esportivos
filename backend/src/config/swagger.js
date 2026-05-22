const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Encontros Esportivos API',
            version: '1.0.0',
            description: 'API para gerenciamento de encontros esportivos — cadastro de usuários, criação e participação em eventos esportivos.',
            contact: {
                name: 'Equipe Encontros Esportivos',
            },
        },
        tags: [
            { name: 'Autenticação', description: 'Endpoints de login e logout' },
            { name: 'Usuários', description: 'Gerenciamento de usuários' },
            { name: 'Eventos', description: 'Gerenciamento de eventos esportivos' },
            { name: 'Participantes', description: 'Inscrição em eventos esportivos' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                Usuario: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid', example: 'a3f8c2d1-4b5e-7f9a-b3c2-d1e2f3a4b5c6' },
                        nome: { type: 'string', example: 'João' },
                        sobrenome: { type: 'string', example: 'Silva' },
                        email: { type: 'string', format: 'email', example: 'joao@email.com' },
                        criado_em: { type: 'string', format: 'date-time' },
                    },
                },
                UsuarioInput: {
                    type: 'object',
                    required: ['nome', 'sobrenome', 'email', 'senha'],
                    properties: {
                        nome: { type: 'string', example: 'João' },
                        sobrenome: { type: 'string', example: 'Silva' },
                        email: { type: 'string', format: 'email', example: 'joao@email.com' },
                        senha: { type: 'string', format: 'password', example: 'senha123' },
                    },
                },
                UsuarioPatch: {
                    type: 'object',
                    properties: {
                        nome: { type: 'string', example: 'João' },
                        sobrenome: { type: 'string', example: 'Silva' },
                        email: { type: 'string', format: 'email', example: 'joao@email.com' },
                    },
                },
                Evento: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid', example: 'a3f8c2d1-4b5e-7f9a-b3c2-d1e2f3a4b5c6' },
                        titulo: { type: 'string', example: 'Pelada de Domingo' },
                        localidade: { type: 'string', example: 'Quadra Central' },
                        esporte: { type: 'string', example: 'Futebol' },
                        qtde_pessoas: { type: 'integer', example: 10 },
                        dat_hora: { type: 'string', format: 'date-time' },
                        criador_id: { type: 'string', format: 'uuid', example: 'a3f8c2d1-4b5e-7f9a-b3c2-d1e2f3a4b5c6' },
                        criado_em: { type: 'string', format: 'date-time' },
                    },
                },
                EventoInput: {
                    type: 'object',
                    required: ['titulo', 'localidade', 'esporte', 'qtde_pessoas', 'dat_hora', 'criador_id'],
                    properties: {
                        titulo: { type: 'string', example: 'Pelada de Domingo' },
                        localidade: { type: 'string', example: 'Quadra Central' },
                        esporte: { type: 'string', example: 'Futebol' },
                        qtde_pessoas: { type: 'integer', example: 10 },
                        dat_hora: { type: 'string', format: 'date-time', example: '2026-12-31T10:00:00' },
                        criador_id: { type: 'string', format: 'uuid', example: 'a3f8c2d1-4b5e-7f9a-b3c2-d1e2f3a4b5c6' },
                    },
                },
                Erro400: {
                    type: 'object',
                    properties: {
                        mensagem: { type: 'string', example: 'Erro: campos obrigatórios ausentes.' },
                    },
                },
                Erro401: {
                    type: 'object',
                    properties: {
                        mensagem: { type: 'string', example: 'Token inválido ou ausente.' },
                    },
                },
                Erro403: {
                    type: 'object',
                    properties: {
                        mensagem: { type: 'string', example: 'Acesso negado.' },
                    },
                },
                Erro404: {
                    type: 'object',
                    properties: {
                        mensagem: { type: 'string', example: 'Recurso não encontrado.' },
                    },
                },
                Erro409: {
                    type: 'object',
                    properties: {
                        mensagem: { type: 'string', example: 'E-mail já cadastrado.' },
                    },
                },
                Erro500: {
                    type: 'object',
                    properties: {
                        mensagem: { type: 'string', example: 'Erro interno do servidor.' },
                    },
                },
            },
        },
    },
    apis: ['./src/routes/*.js'], // lê as anotações das rotas
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;