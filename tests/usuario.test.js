const request = require('supertest');
const app = require('../index')
const pool = require('../src/config/db');

describe('Testes da Rota POST /usuarios', () => {
    afterAll(async () => {
        await pool.end();
    });

    it('Cenário de Falha: Deve retornar 400 se estiver faltando campos obrigatórios', async () => {
        const response = await request(app)
            .post('/usuarios')
            .send({
                nome: "Walker",
                sobrenome: "Patterson"
            })

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Erro: Nome, Sobrenome, E-mail e Senha são obrigatórios.");
    });

    
    it('Cenário de Sucesso: Deve retornar 201 e salvar no banco', async () => {
        const emailDinamico = `teste_${Math.random()}@email.com`;
        const response = await request(app)
            .post('/usuarios')
            .send({
                nome: "Doris",
                sobrenome: "Mcclain",
                email: emailDinamico,
                senha: "password"
            })
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('usuario');
        expect(response.body.mensagem).toBe("Usuário criado com sucesso");
    });
});