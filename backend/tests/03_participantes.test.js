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

describe('Testes da Rota POST /eventos/:id/participantes', () => {
    let eventoId;
    let eventoLotadoId;
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        const criador = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Criador', 'Teste', `criador_${Math.random()}@email.com`, 'hash']);

        const criadorId = criador.rows[0].id;

        const evento = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Evento Teste', 'Quadra A', 'Futebol', 10, criadorId]);

        eventoId = evento.rows[0].id;

        const eventoLotado = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Evento Lotado', 'Quadra B', 'Vôlei', 1, criadorId]);

        eventoLotadoId = eventoLotado.rows[0].id;

        await pool.query(`
            INSERT INTO participantes_evento (evento_id, usuario_id)
            VALUES ($1, $2);
        `, [eventoLotadoId, criadorId]);
    });

    it('Cenário de Falha: Criador não pode se inscrever no próprio evento', async () => {
    const eventoResponse = await request(app)
        .post('/eventos')
        .set('Authorization', `Bearer ${token}`)
        .send({
            titulo: 'Evento do Criador',
            localidade: 'Quadra Teste',
            esporte: 'Tênis',
            qtde_pessoas: 5,
            dat_hora: '2026-12-31T10:00:00'
        });

    const eventoDocriadorId = eventoResponse.body.evento.id;

    const response = await request(app)
        .post(`/eventos/${eventoDocriadorId}/participantes`)
        .set('Authorization', `Bearer ${token}`)
        .send({});

    expect(response.status).toBe(403);
    expect(response.body.mensagem).toBe("O criador não pode se inscrever no próprio evento.");
});

    it('Cenário de Sucesso: Deve retornar 201 confirmando a inscrição', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(201);
        expect(response.body.mensagem).toBe("Inscrição realizada com sucesso.");
        expect(response.body).toHaveProperty('inscricao');
        expect(response.body.inscricao.evento_id).toBe(eventoId);

        const resultado = await pool.query(
            'SELECT * FROM participantes_evento WHERE evento_id = $1',
            [eventoId]
        );
        expect(resultado.rows.length).toBe(1);
    });

    it('Cenário de Falha - Inscrição duplicada: Deve retornar 409', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(409);
        expect(response.body.mensagem).toBe("Usuário já está inscrito neste evento.");
    });

    it('Cenário de Falha - Evento cheio: Deve retornar 409', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoLotadoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(409);
        expect(response.body.mensagem).toBe("Evento já está com o número máximo de participantes.");
    });

    it('Cenário de Falha - Evento inexistente: Deve retornar 404', async () => {
        const response = await request(app)
            .post(`/eventos/${UUID_INEXISTENTE}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha - ID do evento inválido: Deve retornar 400', async () => {
        const response = await request(app)
            .post(`/eventos/${UUID_INVALIDO}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID do evento inválido.");
    });

    it('Cenário de Falha: Deve retornar 401 se não estiver autenticado', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .send({});

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token de autenticação ausente.");
    });
});

describe('Testes da Rota DELETE /eventos/:id/participantes', () => {
    let eventoId;
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        const criador = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Criador', 'Cancel', `criador_cancel_${Math.random()}@email.com`, 'hash']);

        const criadorId = criador.rows[0].id;

        const evento = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Evento Cancelamento', 'Quadra X', 'Futsal', 10, criadorId]);

        eventoId = evento.rows[0].id;

        // inscreve o usuário do token no evento
        await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});
    });

    it('Cenário de Sucesso: Deve retornar 204 e cancelar a inscrição', async () => {
        const response = await request(app)
            .delete(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(204);

        const resultado = await pool.query(
            'SELECT * FROM participantes_evento WHERE evento_id = $1',
            [eventoId]
        );
        expect(resultado.rows.length).toBe(0);
    });

    it('Cenário de Falha: Deve retornar 404 se a inscrição não existir', async () => {
        const response = await request(app)
            .delete(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Inscrição não encontrada.");
    });

    it('Cenário de Falha: Deve retornar 401 se não estiver autenticado', async () => {
        const response = await request(app)
            .delete(`/eventos/${eventoId}/participantes`);

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token de autenticação ausente.");
    });

    it('Cenário de Falha: Deve retornar 400 se o ID do evento for inválido', async () => {
        const response = await request(app)
            .delete(`/eventos/id-invalido/participantes`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID do evento inválido.");
    });
});

describe('Testes da Rota GET /eventos/:id/participantes', () => {
    let eventoId;
    let token;
    let criadorId;

    beforeAll(async () => {
        token = await gerarTokenTeste();

        const criador = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Criador', 'Lista', `criador_lista_${Math.random()}@email.com`, 'hash']);

        criadorId = criador.rows[0].id;

        const evento = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Evento Lista', 'Quadra L', 'Tênis', 5, criadorId]);

        eventoId = evento.rows[0].id;

        // inscreve o usuário do token
        await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});
    });

    it('Cenário de Sucesso: Deve retornar 200 com lista de participantes e vagas', async () => {
        const response = await request(app)
            .get(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('total_inscritos');
        expect(response.body).toHaveProperty('vagas_total');
        expect(response.body).toHaveProperty('vagas_disponiveis');
        expect(Array.isArray(response.body.participantes)).toBe(true);
        expect(response.body.total_inscritos).toBe(1);
        expect(response.body.vagas_total).toBe(5);
        expect(response.body.vagas_disponiveis).toBe(4);
        expect(response.body.participantes[0]).not.toHaveProperty('senha');
    });

    it('Cenário de Falha: Deve retornar 401 se não estiver autenticado', async () => {
        const response = await request(app)
            .get(`/eventos/${eventoId}/participantes`);

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token de autenticação ausente.");
    });

    it('Cenário de Falha: Deve retornar 404 se o evento não existir', async () => {
        const response = await request(app)
            .get(`/eventos/00000000-0000-0000-0000-000000000000/participantes`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha: Deve retornar 400 se o ID for inválido', async () => {
        const response = await request(app)
            .get(`/eventos/id-invalido/participantes`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID do evento inválido.");
    });
});