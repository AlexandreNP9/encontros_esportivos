const request = require('supertest');
const app = require('../index');
const pool = require('../src/config/db');
const bcrypt = require('bcrypt');
const { gerarTokenTeste } = require('./helpers/auth');

const UUID_INVALIDO = 'id-invalido';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

afterAll(async () => {
});

describe('Testes da Rota POST /usuarios', () => {
    it('Cenário de Falha: Deve retornar 400 se estiver faltando campos obrigatórios', async () => {
        const response = await request(app)
            .post('/usuarios')
            .send({ nome: "Walker", sobrenome: "Patterson" });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Erro: Nome, Sobrenome, E-mail e Senha são obrigatórios.");
    });

    it('Cenário de Falha: Deve retornar 400 se o e-mail for inválido', async () => {
        const response = await request(app)
            .post('/usuarios')
            .send({
                nome: "Walker",
                sobrenome: "Patterson",
                email: "email-invalido",
                senha: "password"
            });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Formato de e-mail inválido.");
    });

    it('Cenário de Falha: Deve retornar 409 se o e-mail já estiver cadastrado', async () => {
        const emailDuplicado = `duplicado_${Math.random()}@email.com`;

        await request(app).post('/usuarios').send({
            nome: "Walker",
            sobrenome: "Patterson",
            email: emailDuplicado,
            senha: "password"
        });

        const response = await request(app).post('/usuarios').send({
            nome: "Walker",
            sobrenome: "Patterson",
            email: emailDuplicado,
            senha: "password"
        });

        expect(response.status).toBe(409);
        expect(response.body.mensagem).toBe("E-mail já cadastrado.");
    });

    it('Cenário de Sucesso: Deve retornar 201 e salvar no banco', async () => {
        const emailDinamico = `teste_${Math.random()}@email.com`;
        const senhaOriginal = "password";

        const response = await request(app).post('/usuarios').send({
            nome: "Doris",
            sobrenome: "Mcclain",
            email: emailDinamico,
            senha: senhaOriginal
        });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('usuario');
        expect(response.body.mensagem).toBe("Usuário criado com sucesso");
        expect(response.body.usuario).not.toHaveProperty('senha');

        // valida que o ID retornado é um UUID válido
        expect(response.body.usuario.id).toMatch(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        );

        const resultado = await pool.query(
            'SELECT senha FROM usuarios WHERE email = $1',
            [emailDinamico]
        );

        const hashSalvo = resultado.rows[0].senha;
        expect(hashSalvo).not.toBe(senhaOriginal);
        expect(hashSalvo).toMatch(/^\$2b\$/);
        const senhaConfere = await bcrypt.compare(senhaOriginal, hashSalvo);
        expect(senhaConfere).toBe(true);
    });
});

describe('Testes da Rota GET /usuarios', () => {
    let usuarioCriado;

    beforeAll(async () => {
        const resultado = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id, nome, sobrenome, email, criado_em;
        `, ['Doris', 'Mcclain', `doris_get_${Math.random()}@email.com`, await bcrypt.hash('password', 10)]);

        usuarioCriado = resultado.rows[0];
    });

    describe('GET /usuarios/:id', () => {
        it('Cenário de Sucesso: Deve retornar 200 e os dados do usuário pelo seu ID', async () => {
            const response = await request(app).get(`/usuarios/${usuarioCriado.id}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('usuario');
            expect(response.body.usuario.id).toBe(usuarioCriado.id);
            expect(response.body.usuario).not.toHaveProperty('senha');
        });

        it('Cenário de Falha: Deve retornar 404 se o ID não existir', async () => {
            const response = await request(app).get(`/usuarios/${UUID_INEXISTENTE}`);

            expect(response.status).toBe(404);
            expect(response.body.mensagem).toBe("Usuário não encontrado.");
        });

        it('Cenário de Falha: Deve retornar 400 se o ID for inválido', async () => {
            const response = await request(app).get(`/usuarios/${UUID_INVALIDO}`);

            expect(response.status).toBe(400);
            expect(response.body.mensagem).toBe("ID inválido.");
        });

        it('Cenário de Falha: Deve retornar 404 se o usuário estiver deletado', async () => {
            const emailDeletado = `deletado_${Math.random()}@email.com`;

            const resultado = await pool.query(`
                INSERT INTO usuarios (nome, sobrenome, email, senha, deletado_em)
                VALUES ($1, $2, $3, $4, NOW())
                RETURNING id;
            `, ['Deletado', 'Teste', emailDeletado, 'hash']);

            const idDeletado = resultado.rows[0].id;

            const response = await request(app).get(`/usuarios/${idDeletado}`);

            expect(response.status).toBe(404);
            expect(response.body.mensagem).toBe("Usuário não encontrado.");
        });
    });

    describe('GET /usuarios?nome=', () => {
        it('Cenário de Sucesso: Deve retornar 200 e usuários filtrados pelo nome', async () => {
            const response = await request(app).get('/usuarios?nome=Doris');

            expect(response.status).toBe(200);
            expect(response.body.usuarios.length).toBeGreaterThan(0);
            expect(response.body.usuarios[0].nome).toBe('Doris');
            expect(response.body.usuarios[0]).not.toHaveProperty('senha');
        });

        it('Cenário de Sucesso: Deve retornar 200 e array vazio se nome não existir', async () => {
            const response = await request(app).get('/usuarios?nome=NomeQueNaoExiste');

            expect(response.status).toBe(200);
            expect(response.body.usuarios).toEqual([]);
        });
    });

    describe('GET /usuarios?nome=&sobrenome=', () => {
        it('Cenário de Sucesso: Deve retornar 200 e usuários filtrados por nome e sobrenome', async () => {
            const response = await request(app).get('/usuarios?nome=Doris&sobrenome=Mcclain');

            expect(response.status).toBe(200);
            expect(response.body.usuarios.length).toBeGreaterThan(0);
            expect(response.body.usuarios[0].nome).toBe('Doris');
            expect(response.body.usuarios[0].sobrenome).toBe('Mcclain');
            expect(response.body.usuarios[0]).not.toHaveProperty('senha');
        });

        it('Cenário de Sucesso: Deve retornar 200 e array vazio se combinação não existir', async () => {
            const response = await request(app).get('/usuarios?nome=Doris&sobrenome=SobrenomeErrado');

            expect(response.status).toBe(200);
            expect(response.body.usuarios).toEqual([]);
        });
    });
});

describe('Testes da Rota PATCH /usuarios/:id', () => {
    let usuarioCriado;
    let token;

    beforeAll(async () => {
        const senhaOriginal = 'password123';
        const emailUsuario = `patch_${Math.random()}@email.com`;

        const senhaHash = await bcrypt.hash(senhaOriginal, 10);
        const resultado = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id, nome, sobrenome, email, criado_em;
        `, ['Patch', 'Teste', emailUsuario, senhaHash]);

        usuarioCriado = resultado.rows[0];

        const loginResponse = await request(app)
            .post('/auth/login')
            .send({ email: emailUsuario, senha: senhaOriginal });

        token = loginResponse.body.token;
    });

    it('Cenário de Falha: Deve retornar 403 se não for o próprio usuário', async () => {
        const outroToken = await gerarTokenTeste();

        const response = await request(app)
            .patch(`/usuarios/${usuarioCriado.id}`)
            .set('Authorization', `Bearer ${outroToken}`)
            .send({ nome: "Hackeado" });

        expect(response.status).toBe(403);
        expect(response.body.mensagem).toBe("Sem permissão para atualizar este perfil.");
    });

    it('Cenário de Sucesso: Deve atualizar apenas o nome e retornar 200', async () => {
        const response = await request(app)
            .patch(`/usuarios/${usuarioCriado.id}`)
            .set('Authorization', `Bearer ${token}`) 
            .send({ nome: "NomeAtualizado" });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('usuario');
        expect(response.body.usuario.nome).toBe("NomeAtualizado");
        expect(response.body.usuario).not.toHaveProperty('senha');

        const resultado = await pool.query(
            'SELECT nome FROM usuarios WHERE id = $1',
            [usuarioCriado.id]
        );
        expect(resultado.rows[0].nome).toBe("NomeAtualizado");
    });

    it('Cenário de Sucesso: Deve atualizar apenas o email e retornar 200', async () => {
        const novoEmail = `atualizado_${Math.random()}@email.com`;

        const response = await request(app)
            .patch(`/usuarios/${usuarioCriado.id}`)
            .set('Authorization', `Bearer ${token}`) 
            .send({ email: novoEmail });

        expect(response.status).toBe(200);
        expect(response.body.usuario.email).toBe(novoEmail);
    });

    it('Cenário de Falha: Deve retornar 403 se o usuário não existir', async () => {
        const response = await request(app)
            .patch(`/usuarios/${UUID_INEXISTENTE}`)
            .set('Authorization', `Bearer ${token}`) 
            .send({ nome: "Teste" });

        expect(response.status).toBe(403);
        expect(response.body.mensagem).toBe("Sem permissão para atualizar este perfil.");
    });

    it('Cenário de Falha: Deve retornar 400 se o ID for inválido', async () => {
        const response = await request(app)
            .patch(`/usuarios/${UUID_INVALIDO}`)
            .set('Authorization', `Bearer ${token}`) 
            .send({ nome: "Teste" });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID inválido.");
    });

    it('Cenário de Falha: Deve retornar 400 se nenhum campo válido for enviado', async () => {
        const response = await request(app)
            .patch(`/usuarios/${usuarioCriado.id}`)
            .set('Authorization', `Bearer ${token}`) 
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Nenhum campo válido para atualizar.");
    });

    it('Cenário de Falha: Deve retornar 400 se o e-mail for inválido', async () => {
        const response = await request(app)
            .patch(`/usuarios/${usuarioCriado.id}`)
            .set('Authorization', `Bearer ${token}`) 
            .send({ email: "email-invalido" });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Formato de e-mail inválido.");
    });

    it('Cenário de Falha: Deve retornar 409 se o e-mail já estiver cadastrado', async () => {
        const segundo = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id, email;
        `, ['Segundo', 'Usuario', `segundo_${Math.random()}@email.com`, 'hash']);

        const response = await request(app)
            .patch(`/usuarios/${usuarioCriado.id}`)
            .set('Authorization', `Bearer ${token}`) 
            .send({ email: segundo.rows[0].email });

        expect(response.status).toBe(409);
        expect(response.body.mensagem).toBe("E-mail já cadastrado.");
    });
});

describe('Testes da Rota DELETE /usuarios/:id', () => {
    let usuarioCriado;
    let token;

    beforeAll(async () => {
        const senhaOriginal = 'password123';
        const emailUsuario = `delete_${Math.random()}@email.com`;

        const senhaHash = await bcrypt.hash(senhaOriginal, 10);
        const resultado = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id, email;
        `, ['Delete', 'Teste', emailUsuario, senhaHash]);

        usuarioCriado = resultado.rows[0];

        const loginResponse = await request(app)
            .post('/auth/login')
            .send({ email: emailUsuario, senha: senhaOriginal });

        token = loginResponse.body.token;
    });

    it('Cenário de Falha: Deve retornar 403 se não for o próprio usuário', async () => {
        const response = await request(app)
            .delete(`/usuarios/${UUID_INEXISTENTE}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(403);
        expect(response.body.mensagem).toBe("Sem permissão para deletar este usuário.");
    });

    it('Cenário de Sucesso: Deve marcar deletado_em e retornar 204', async () => {
        const response = await request(app)
            .delete(`/usuarios/${usuarioCriado.id}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(204);

        const resultado = await pool.query(
            'SELECT deletado_em FROM usuarios WHERE id = $1',
            [usuarioCriado.id]
        );
        expect(resultado.rows[0].deletado_em).not.toBeNull();
    });

    it('Cenário de Falha: Deve retornar 401 se o usuário já estiver deletado', async () => {
        const response = await request(app)
            .delete(`/usuarios/${usuarioCriado.id}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Usuário não encontrado ou inativo.");
    });

    it('Cenário de Falha: Deve retornar 401 ao usar token de usuário deletado com ID inválido', async () => {
        const response = await request(app)
            .delete(`/usuarios/id-invalido`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Usuário não encontrado ou inativo.");
    });

    it('Cenário de Sucesso: Usuário deletado não deve aparecer no GET /usuarios', async () => {
        const response = await request(app).get('/usuarios');

        expect(response.status).toBe(200);
        const ids = response.body.usuarios.map(u => u.id);
        expect(ids).not.toContain(usuarioCriado.id);
    });
});