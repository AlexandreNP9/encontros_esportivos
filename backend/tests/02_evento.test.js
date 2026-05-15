const request = require('supertest');
const app = require('../index');
const pool = require('../src/config/db');
const { gerarTokenTeste } = require('./helpers/auth');

const UUID_INVALIDO = 'id-invalido';
const UUID_INEXISTENTE = '00000000-0000-0000-0000-000000000000';

afterAll(async () => {
    await pool.query('TRUNCATE TABLE participantes_evento, eventos, usuarios RESTART IDENTITY CASCADE');
    await pool.end();
});

describe('Testes da Rota POST /eventos', () => {
    let criadorId;
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();
        const result = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Criador', 'Evento', `criador_${Math.random()}@email.com`, 'hash']);

        criadorId = result.rows[0].id;
    });

    it('Cenário de Falha: Deve retornar 400 se faltar campos obrigatórios', async () => {
        const response = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({ titulo: "Teste Evento" });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Erro: Todos os campos são obrigatórios.");
    });

    it('Cenário de Falha: Deve retornar 400 se qtde_pessoas for inválida', async () => {
        const response = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: "Teste Evento",
                localidade: "Quadra X",
                esporte: "Vôlei",
                qtde_pessoas: -1,
                dat_hora: "2026-12-31T10:00:00",
                criador_id: criadorId
            });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Quantidade de pessoas deve ser um número inteiro positivo.");
    });

    it('Cenário de Falha: Deve retornar 400 se dat_hora for inválida', async () => {
        const response = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: "Teste Evento",
                localidade: "Quadra X",
                esporte: "Vôlei",
                qtde_pessoas: 10,
                dat_hora: "data-invalida",
                criador_id: criadorId
            });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Data e hora inválidas.");
    });

    it('Cenário de Falha: Deve retornar 400 se criador_id não existir no banco', async () => {
        const response = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: "Teste Evento",
                localidade: "Quadra X",
                esporte: "Vôlei",
                qtde_pessoas: 10,
                dat_hora: "2026-12-31T10:00:00",
                criador_id: UUID_INEXISTENTE
            });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Criador não encontrado.");
    });

    it('Cenário de Falha: Deve retornar 400 se criador_id for inválido', async () => {
        const response = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: "Teste Evento",
                localidade: "Quadra X",
                esporte: "Vôlei",
                qtde_pessoas: 10,
                dat_hora: "2026-12-31T10:00:00",
                criador_id: UUID_INVALIDO
            });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("criador_id inválido.");
    });

    it('Cenário de Sucesso: Deve retornar 201 e salvar no banco', async () => {
        const response = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: "Teste Evento Sucesso",
                localidade: "Quadra Central",
                esporte: "Vôlei",
                qtde_pessoas: 12,
                dat_hora: "2026-12-31T10:00:00",
                criador_id: criadorId
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('evento');
        expect(response.body.mensagem).toBe("Evento criado com sucesso.");
        expect(response.body.evento.titulo).toBe("Teste Evento Sucesso");
        expect(response.body.evento.criador_id).toBe(criadorId);
        expect(response.body.evento.id).toMatch(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        );

        const resultado = await pool.query(
            'SELECT * FROM eventos WHERE titulo = $1',
            ["Teste Evento Sucesso"]
        );
        expect(resultado.rows.length).toBeGreaterThan(0);
    });
});

describe('Testes da Rota GET /eventos', () => {
    let eventoCriado;
    let criadorId;

    beforeAll(async () => {
        const user = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['User', 'Evento', `user_${Math.random()}@email.com`, 'hash']);

        criadorId = user.rows[0].id;

        const evento = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING *;
        `, ['Teste Evento GET', 'Quadra A', 'Futebol', 10, criadorId]);

        eventoCriado = evento.rows[0];
    });

    describe('GET /eventos/:id', () => {
        it('Cenário de Sucesso: Deve retornar 200 e os dados do evento', async () => {
            const response = await request(app).get(`/eventos/${eventoCriado.id}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('evento');
            expect(response.body.evento.id).toBe(eventoCriado.id);
        });

        it('Cenário de Sucesso: Deve retornar 200 e listar todos os eventos', async () => {
            const response = await request(app).get('/eventos');

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body.eventos)).toBe(true);
        });

        it('Cenário de Falha: Deve retornar 404 se não existir', async () => {
            const response = await request(app).get(`/eventos/${UUID_INEXISTENTE}`);

            expect(response.status).toBe(404);
            expect(response.body.mensagem).toBe("Evento não encontrado.");
        });

        it('Cenário de Falha: Deve retornar 400 se ID inválido', async () => {
            const response = await request(app).get(`/eventos/${UUID_INVALIDO}`);

            expect(response.status).toBe(400);
            expect(response.body.mensagem).toBe("ID inválido.");
        });
    });

    describe('GET /eventos?esporte=', () => {
        it('Cenário de Sucesso: Deve retornar eventos filtrados por esporte', async () => {
            const response = await request(app).get('/eventos?esporte=Futebol');

            expect(response.status).toBe(200);
            expect(response.body.eventos.length).toBeGreaterThan(0);
        });

        it('Cenário de Sucesso: Deve retornar array vazio se não existir', async () => {
            const response = await request(app).get('/eventos?esporte=Inexistente');

            expect(response.status).toBe(200);
            expect(response.body.eventos).toEqual([]);
        });

        it('Cenário de Sucesso: Deve retornar eventos filtrados por localidade', async () => {
            const response = await request(app).get('/eventos?localidade=Quadra A');

            expect(response.status).toBe(200);
            expect(response.body.eventos.length).toBeGreaterThan(0);
        });
    });
});

describe('Testes da Rota DELETE /eventos/:id', () => {
    let eventoId;
    let criadorId;
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();
        const user = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Delete', 'Evento', `delete_${Math.random()}@email.com`, 'hash']);

        criadorId = user.rows[0].id;

        const evento = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Teste Evento DELETE', 'Quadra B', 'Basquete', 10, criadorId]);

        eventoId = evento.rows[0].id;
    });

    it('Cenário de Falha: Deve retornar 403 se o usuário não for o criador', async () => {
        const outroUsuario = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Outro', 'Usuario', `outro_${Math.random()}@email.com`, 'hash']);

        const outroId = outroUsuario.rows[0].id;

        const response = await request(app)
            .delete(`/eventos/${eventoId}`)
            .set('Authorization', `Bearer ${token}`)
            .set('Content-Type', 'application/json')
            .send({ usuario_id: outroId });

        expect(response.status).toBe(403);
        expect(response.body.mensagem).toBe("Apenas o criador pode deletar o evento.");
    });

    it('Cenário de Sucesso: Deve retornar 204 e marcar deletado_em', async () => {
        const response = await request(app)
            .delete(`/eventos/${eventoId}`)
            .set('Authorization', `Bearer ${token}`)
            .set('Content-Type', 'application/json')
            .send({ usuario_id: criadorId });

        expect(response.status).toBe(204);

        const resultado = await pool.query(
            'SELECT deletado_em FROM eventos WHERE id = $1',
            [eventoId]
        );
        expect(resultado.rows[0].deletado_em).not.toBeNull();
    });

    it('Cenário de Falha: Deve retornar 404 se evento já estiver deletado', async () => {
        const response = await request(app)
            .delete(`/eventos/${eventoId}`)
            .set('Authorization', `Bearer ${token}`)
            .set('Content-Type', 'application/json')
            .send({ usuario_id: criadorId });

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha: Deve retornar 404 se não existir', async () => {
        const response = await request(app)
            .delete(`/eventos/${UUID_INEXISTENTE}`)
            .set('Authorization', `Bearer ${token}`)
            .set('Content-Type', 'application/json')
            .send({ usuario_id: criadorId });

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha: Deve retornar 400 se ID inválido', async () => {
        const response = await request(app)
            .delete(`/eventos/${UUID_INVALIDO}`)
            .set('Authorization', `Bearer ${token}`)
            .set('Content-Type', 'application/json')
            .send({ usuario_id: criadorId });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID inválido.");
    });

    it('Cenário de Integração: Evento deletado não deve aparecer no GET /eventos', async () => {
        const response = await request(app).get('/eventos');

        expect(response.status).toBe(200);
        const ids = response.body.eventos.map(e => e.id);
        expect(ids).not.toContain(eventoId);
    });
});

describe('Testes da Rota PATCH /eventos/:id', () => {
    let eventoId;
    let criadorId;
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        const user = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Patch', 'Evento', `patch_${Math.random()}@email.com`, 'hash']);

        criadorId = user.rows[0].id;

        const evento = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Teste Evento PATCH', 'Quadra C', 'Vôlei', 10, criadorId]);

        eventoId = evento.rows[0].id;
    });

    it('Cenário de Sucesso: Deve atualizar apenas um campo e retornar 200', async () => {
        const response = await request(app)
            .patch(`/eventos/${eventoId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ titulo: "Evento Atualizado PATCH" });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('evento');
        expect(response.body.evento.titulo).toBe("Evento Atualizado PATCH");

        const resultado = await pool.query(
            'SELECT titulo FROM eventos WHERE id = $1',
            [eventoId]
        );
        expect(resultado.rows[0].titulo).toBe("Evento Atualizado PATCH");
    });

    it('Cenário de Falha: Deve retornar 401 se não estiver autenticado', async () => {
        const response = await request(app)
            .patch(`/eventos/${eventoId}`)
            .send({ titulo: "Teste" });

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token de autenticação ausente.");
    });

    it('Cenário de Falha: Deve retornar 400 se nenhum campo válido for enviado', async () => {
        const response = await request(app)
            .patch(`/eventos/${eventoId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Nenhum campo válido para atualizar.");
    });

    it('Cenário de Falha: Deve retornar 404 se não existir', async () => {
        const response = await request(app)
            .patch(`/eventos/${UUID_INEXISTENTE}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ titulo: "Teste" });

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha: Deve retornar 400 se ID inválido', async () => {
        const response = await request(app)
            .patch(`/eventos/${UUID_INVALIDO}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ titulo: "Teste" });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID inválido.");
    });
});