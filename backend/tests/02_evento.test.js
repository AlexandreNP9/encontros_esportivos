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
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();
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
                dat_hora: "2026-12-31T10:00:00"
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
                dat_hora: "data-invalida"
            });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Data e hora inválidas.");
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
                dat_hora: "2026-12-31T10:00:00"
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('evento');
        expect(response.body.mensagem).toBe("Evento criado com sucesso.");
        expect(response.body.evento.titulo).toBe("Teste Evento Sucesso");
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

describe('Testes da Rota GET /eventos/criados', () => {
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        // cria dois eventos com o token do usuário
        await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: 'Evento Criado 1',
                localidade: 'Quadra A',
                esporte: 'Futebol',
                qtde_pessoas: 10,
                dat_hora: '2026-12-31T10:00:00'
            });

        await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: 'Evento Criado 2',
                localidade: 'Quadra B',
                esporte: 'Vôlei',
                qtde_pessoas: 8,
                dat_hora: '2026-12-31T12:00:00'
            });
    });

    it('Cenário de Sucesso: Deve retornar 200 e apenas os eventos do usuário autenticado', async () => {
        const response = await request(app)
            .get('/eventos/criados')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.eventos)).toBe(true);
        expect(response.body.eventos.length).toBeGreaterThanOrEqual(2);

        const criadorId = response.body.eventos[0].criador_id;
        response.body.eventos.forEach(evento => {
            expect(evento.criador_id).toBe(criadorId);
        });
    });

    it('Cenário de Falha: Deve retornar 401 se não estiver autenticado', async () => {
        const response = await request(app).get('/eventos/criados');

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token de autenticação ausente.");
    });

    it('Cenário de Sucesso: Deve retornar array vazio se o usuário não tiver eventos', async () => {
        const outroToken = await gerarTokenTeste();

        const response = await request(app)
            .get('/eventos/criados')
            .set('Authorization', `Bearer ${outroToken}`);

        expect(response.status).toBe(200);
        expect(response.body.eventos).toEqual([]);
    });
});

describe('Testes da Rota GET /eventos/participando', () => {
    let token;
    let eventoId;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        // cria um evento com outro usuário
        const criador = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Criador', 'Historico', `criador_historico_${Math.random()}@email.com`, 'hash']);

        const eventoResponse = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Evento Histórico', 'Quadra H', 'Handebol', 10, criador.rows[0].id]);

        eventoId = eventoResponse.rows[0].id;

        // inscreve o usuário do token no evento
        await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});
    });

    it('Cenário de Sucesso: Deve retornar 200 e os eventos em que o usuário participa', async () => {
        const response = await request(app)
            .get('/eventos/participando')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.eventos)).toBe(true);
        expect(response.body.eventos.length).toBeGreaterThanOrEqual(1);

        const ids = response.body.eventos.map(e => e.id);
        expect(ids).toContain(eventoId);
    });

    it('Cenário de Falha: Deve retornar 401 se não estiver autenticado', async () => {
        const response = await request(app).get('/eventos/participando');

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token de autenticação ausente.");
    });

    it('Cenário de Sucesso: Deve retornar array vazio se o usuário não tiver inscrições', async () => {
        const outroToken = await gerarTokenTeste();

        const response = await request(app)
            .get('/eventos/participando')
            .set('Authorization', `Bearer ${outroToken}`);

        expect(response.status).toBe(200);
        expect(response.body.eventos).toEqual([]);
    });
});

describe('Testes da Rota DELETE /eventos/:id', () => {
    let eventoId;
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        const eventoResponse = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: 'Teste Evento DELETE',
                localidade: 'Quadra B',
                esporte: 'Basquete',
                qtde_pessoas: 10,
                dat_hora: '2026-12-31T10:00:00'
            });

        eventoId = eventoResponse.body.evento.id;
    });

    it('Cenário de Falha: Deve retornar 403 se o usuário não for o criador', async () => {
        const outroToken = await gerarTokenTeste();

        const response = await request(app)
            .delete(`/eventos/${eventoId}`)
            .set('Authorization', `Bearer ${outroToken}`);

        expect(response.status).toBe(403);
        expect(response.body.mensagem).toBe("Apenas o criador pode deletar o evento.");
    });

    it('Cenário de Falha: Deve retornar 404 se não existir', async () => {
        const response = await request(app)
            .delete(`/eventos/${UUID_INEXISTENTE}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha: Deve retornar 400 se ID inválido', async () => {
        const response = await request(app)
            .delete(`/eventos/${UUID_INVALIDO}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID inválido.");
    });

    it('Cenário de Sucesso: Deve retornar 204 e marcar deletado_em', async () => {
        const response = await request(app)
            .delete(`/eventos/${eventoId}`)
            .set('Authorization', `Bearer ${token}`);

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
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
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
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        const eventoResponse = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: 'Teste Evento PATCH',
                localidade: 'Quadra C',
                esporte: 'Vôlei',
                qtde_pessoas: 10,
                dat_hora: '2026-12-31T10:00:00'
            });

        eventoId = eventoResponse.body.evento.id;
    });

    it('Cenário de Falha: Deve retornar 403 se o usuário não for o criador', async () => {
        const outroToken = await gerarTokenTeste();

        const response = await request(app)
            .patch(`/eventos/${eventoId}`)
            .set('Authorization', `Bearer ${outroToken}`)
            .send({ titulo: "Tentativa de Hack" });

        expect(response.status).toBe(403);
        expect(response.body.mensagem).toBe("Apenas o criador pode atualizar o evento.");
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

describe('Testes da Rota PATCH /eventos/:id/placar', () => {
    let eventoFuturoId;
    let eventoPassadoId;
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        // evento futuro
        const futuro = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: 'Evento Futuro Placar',
                localidade: 'Quadra P',
                esporte: 'Futebol',
                qtde_pessoas: 10,
                dat_hora: '2099-12-31T10:00:00'
            });

        eventoFuturoId = futuro.body.evento.id;

        // evento passado
        const passado = await request(app)
            .post('/eventos')
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: 'Evento Passado Placar',
                localidade: 'Quadra P',
                esporte: 'Vôlei',
                qtde_pessoas: 6,
                dat_hora: '2020-01-01T10:00:00'
            });

        eventoPassadoId = passado.body.evento.id;
    });

    it('Cenário de Sucesso: Deve registrar placar e retornar 200', async () => {
        const response = await request(app)
            .patch(`/eventos/${eventoPassadoId}/placar`)
            .set('Authorization', `Bearer ${token}`)
            .send({ placar_time_a: 3, placar_time_b: 1 });

        expect(response.status).toBe(200);
        expect(response.body.mensagem).toBe("Placar registrado com sucesso.");
        expect(response.body.evento.placar_time_a).toBe(3);
        expect(response.body.evento.placar_time_b).toBe(1);
    });

    it('Cenário de Falha: Deve retornar 400 se o evento ainda não ocorreu', async () => {
        const response = await request(app)
            .patch(`/eventos/${eventoFuturoId}/placar`)
            .set('Authorization', `Bearer ${token}`)
            .send({ placar_time_a: 2, placar_time_b: 0 });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("O placar só pode ser registrado após o evento ter ocorrido.");
    });

    it('Cenário de Falha: Deve retornar 403 se não for o criador', async () => {
        const outroToken = await gerarTokenTeste();

        const response = await request(app)
            .patch(`/eventos/${eventoPassadoId}/placar`)
            .set('Authorization', `Bearer ${outroToken}`)
            .send({ placar_time_a: 1, placar_time_b: 1 });

        expect(response.status).toBe(403);
        expect(response.body.mensagem).toBe("Apenas o criador pode registrar o placar.");
    });

    it('Cenário de Falha: Deve retornar 400 se placar for negativo', async () => {
        const response = await request(app)
            .patch(`/eventos/${eventoPassadoId}/placar`)
            .set('Authorization', `Bearer ${token}`)
            .send({ placar_time_a: -1, placar_time_b: 0 });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Placar deve ser um número inteiro não negativo.");
    });

    it('Cenário de Falha: Deve retornar 400 se campos estiverem ausentes', async () => {
        const response = await request(app)
            .patch(`/eventos/${eventoPassadoId}/placar`)
            .set('Authorization', `Bearer ${token}`)
            .send({ placar_time_a: 2 });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Placar do time A e time B são obrigatórios.");
    });

    it('Cenário de Falha: Deve retornar 404 se evento não existir', async () => {
        const response = await request(app)
            .patch(`/eventos/00000000-0000-0000-0000-000000000000/placar`)
            .set('Authorization', `Bearer ${token}`)
            .send({ placar_time_a: 2, placar_time_b: 1 });

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });
});