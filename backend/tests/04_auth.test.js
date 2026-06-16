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

describe('Testes do Middleware de Autenticação', () => {
    let token;

    beforeAll(async () => {
        // faz login para pegar um token válido
        const resultado = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Middleware', 'Teste', `middleware_${Math.random()}@email.com`, await bcrypt.hash('password123', 10)]);

        const response = await request(app)
            .post('/auth/login')
            .send({
                email: resultado.rows[0].email,
                senha: 'password123'
            });

        // precisa do email para login — refaça a query retornando email também
        const user = await pool.query(
            'SELECT email FROM usuarios WHERE id = $1',
            [resultado.rows[0].id]
        );

        const loginResponse = await request(app)
            .post('/auth/login')
            .send({
                email: user.rows[0].email,
                senha: 'password123'
            });

        token = loginResponse.body.token;
    });

    it('Cenário de Falha: Deve retornar 401 se o token estiver ausente', async () => {
        const response = await request(app)
            .patch(`/usuarios/00000000-0000-0000-0000-000000000000`)
            .send({ nome: "Teste" });

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token de autenticação ausente.");
    });

    it('Cenário de Falha: Deve retornar 401 se o token for inválido', async () => {
        const response = await request(app)
            .patch(`/usuarios/00000000-0000-0000-0000-000000000000`)
            .set('Authorization', 'Bearer token.invalido.aqui')
            .send({ nome: "Teste" });

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token inválido ou expirado.");
    });

    it('Cenário de Sucesso: Deve passar pelo middleware com token válido', async () => {
        const response = await request(app)
            .patch(`/usuarios/00000000-0000-0000-0000-000000000000`)
            .set('Authorization', `Bearer ${token}`)
            .send({ nome: "Teste" });

        expect(response.status).toBe(403);
    });
});

describe('Testes de Usuário Deletado com Token Válido', () => {
    let token;
    let usuarioId;

    beforeAll(async () => {
        const senhaOriginal = 'password123';
        const senhaHash = await bcrypt.hash(senhaOriginal, 10);
        const email = `deletado_token_${Math.random()}@email.com`;

        const resultado = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Deletado', 'Token', email, senhaHash]);

        usuarioId = resultado.rows[0].id;

        const loginResponse = await request(app)
            .post('/auth/login')
            .send({ email, senha: senhaOriginal });

        token = loginResponse.body.token;

        await pool.query(
            'UPDATE usuarios SET deletado_em = NOW() WHERE id = $1',
            [usuarioId]
        );
    });

    it('Cenário de Falha: Token de usuário deletado deve retornar 401 em rota protegida', async () => {
        const response = await request(app)
            .patch(`/usuarios/${usuarioId}`) // ← usar usuarioId, não usuarioCriado
            .set('Authorization', `Bearer ${token}`)
            .send({ nome: "Tentativa" });

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Usuário não encontrado ou inativo.");
    });

    it('Cenário de Falha: Token de usuário deletado deve retornar 401 independente do endpoint', async () => {
        const response = await request(app)
            .patch(`/usuarios/00000000-0000-0000-0000-000000000000`) // ← usar UUID diretamente
            .set('Authorization', `Bearer ${token}`)
            .send({ nome: "Tentativa" });

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Usuário não encontrado ou inativo.");
    });
});

describe('Testes de Rate Limiting no Login', () => {
    it('Cenário de Falha: Deve retornar 429 após 10 tentativas malsucedidas', async () => {
        const email = `ratelimit_${Math.random()}@email.com`;

        // faz 10 tentativas com senha errada
        for (let i = 0; i < 10; i++) {
            await request(app)
                .post('/auth/login')
                .send({ email, senha: 'senhaerrada' });
        }

        // 11ª tentativa deve retornar 429
        const response = await request(app)
            .post('/auth/login')
            .send({ email, senha: 'senhaerrada' });

        expect(response.status).toBe(429);
        expect(response.body.mensagem).toBe("Muitas tentativas de login. Tente novamente em 15 minutos.");
    });
});