const request = require('supertest');
const app = require('../index');
const pool = require('../src/config/db');
const bcrypt = require('bcrypt');

describe('Testes da Rota POST /auth/login', () => {
    let usuarioCriado;
    const senhaOriginal = 'password123';

    beforeAll(async () => {
        const senhaHash = await bcrypt.hash(senhaOriginal, 10);
        const resultado = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id, nome, sobrenome, email;
        `, ['Auth', 'Teste', `auth_${Math.random()}@email.com`, senhaHash]);

        usuarioCriado = resultado.rows[0];
    });

    it('Cenário de Sucesso: Deve retornar 200 e um token JWT', async () => {
        const response = await request(app)
            .post('/auth/login')
            .send({
                email: usuarioCriado.email,
                senha: senhaOriginal
            });

        expect(response.status).toBe(200);
        expect(response.body.mensagem).toBe("Login realizado com sucesso.");
        expect(response.body).toHaveProperty('token');
        expect(response.body).toHaveProperty('usuario');
        expect(response.body.usuario.id).toBe(usuarioCriado.id);
        expect(response.body.usuario).not.toHaveProperty('senha');

        // valida que o token é um JWT válido (3 partes separadas por ponto)
        const partes = response.body.token.split('.');
        expect(partes.length).toBe(3);
    });

    it('Cenário de Falha: Deve retornar 400 se campos estiverem ausentes', async () => {
        const response = await request(app)
            .post('/auth/login')
            .send({ email: usuarioCriado.email });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("E-mail e senha são obrigatórios.");
    });

    it('Cenário de Falha: Deve retornar 401 se o e-mail não existir', async () => {
        const response = await request(app)
            .post('/auth/login')
            .send({
                email: 'naoexiste@email.com',
                senha: senhaOriginal
            });

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Credenciais inválidas.");
    });

    it('Cenário de Falha: Deve retornar 401 se a senha estiver errada', async () => {
        const response = await request(app)
            .post('/auth/login')
            .send({
                email: usuarioCriado.email,
                senha: 'senhaerrada'
            });

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Credenciais inválidas.");
    });

    it('Cenário de Falha: Deve retornar 401 se o usuário estiver deletado', async () => {
        const resultado = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha, deletado_em)
            VALUES ($1, $2, $3, $4, NOW())
            RETURNING id;
        `, ['Deletado', 'Auth', `deletado_auth_${Math.random()}@email.com`, await bcrypt.hash(senhaOriginal, 10)]);

        const response = await request(app)
            .post('/auth/login')
            .send({
                email: `deletado_auth_${Math.random()}@email.com`,
                senha: senhaOriginal
            });

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Credenciais inválidas.");
    });
});

describe('Testes da Rota POST /auth/logout', () => {
    it('Cenário de Sucesso: Deve retornar 200', async () => {
        const response = await request(app)
            .post('/auth/logout');

        expect(response.status).toBe(200);
        expect(response.body.mensagem).toBe("Logout realizado com sucesso.");
    });
});