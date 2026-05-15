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
    let usuarioId;
    let eventoLotadoId;
    let token;

    beforeAll(async () => {
        token = await gerarTokenTeste();
        // cria usuário
        const usuario = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Jogador', 'Teste', `jogador_${Math.random()}@email.com`, 'hash']);

        usuarioId = usuario.rows[0].id;

        // cria criador
        const criador = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Criador', 'Teste', `criador_${Math.random()}@email.com`, 'hash']);

        const criadorId = criador.rows[0].id;

        // cria evento normal com 10 vagas
        const evento = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Evento Teste', 'Quadra A', 'Futebol', 10, criadorId]);

        eventoId = evento.rows[0].id;

        // cria evento lotado com 1 vaga e já inscreve o criador
        const eventoLotado = await pool.query(`
            INSERT INTO eventos (titulo, localidade, esporte, qtde_pessoas, dat_hora, criador_id)
            VALUES ($1, $2, $3, $4, NOW(), $5)
            RETURNING id;
        `, ['Evento Lotado', 'Quadra B', 'Vôlei', 1, criadorId]);

        eventoLotadoId = eventoLotado.rows[0].id;

        // inscreve o criador no evento lotado para ocupar a única vaga
        await pool.query(`
            INSERT INTO participantes_evento (evento_id, usuario_id)
            VALUES ($1, $2);
        `, [eventoLotadoId, criadorId]);
    });

    it('Cenário de Sucesso: Deve retornar 201 confirmando a inscrição', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({ usuario_id: usuarioId });

        expect(response.status).toBe(201);
        expect(response.body.mensagem).toBe("Inscrição realizada com sucesso.");
        expect(response.body).toHaveProperty('inscricao');
        expect(response.body.inscricao.evento_id).toBe(eventoId);
        expect(response.body.inscricao.usuario_id).toBe(usuarioId);

        // confirma no banco
        const resultado = await pool.query(
            'SELECT * FROM participantes_evento WHERE evento_id = $1 AND usuario_id = $2',
            [eventoId, usuarioId]
        );
        expect(resultado.rows.length).toBe(1);
    });

    it('Cenário de Falha - Inscrição duplicada: Deve retornar 409', async () => {
        // tenta inscrever o mesmo usuário novamente
        const response = await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({ usuario_id: usuarioId });

        expect(response.status).toBe(409);
        expect(response.body.mensagem).toBe("Usuário já está inscrito neste evento.");
    });

    it('Cenário de Falha - Evento cheio: Deve retornar 409', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoLotadoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({ usuario_id: usuarioId });

        expect(response.status).toBe(409);
        expect(response.body.mensagem).toBe("Evento já está com o número máximo de participantes.");
    });

    it('Cenário de Falha - Evento inexistente: Deve retornar 404', async () => {
        const response = await request(app)
            .post(`/eventos/${UUID_INEXISTENTE}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({ usuario_id: usuarioId });

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha - Usuário inexistente: Deve retornar 404', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({ usuario_id: UUID_INEXISTENTE });

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Usuário não encontrado.");
    });

    it('Cenário de Falha - ID do evento inválido: Deve retornar 400', async () => {
        const response = await request(app)
            .post(`/eventos/${UUID_INVALIDO}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({ usuario_id: usuarioId });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID do evento inválido.");
    });

    it('Cenário de Falha - usuario_id ausente: Deve retornar 400', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("usuario_id é obrigatório.");
    });

    it('Cenário de Falha - usuario_id inválido: Deve retornar 400', async () => {
        const response = await request(app)
            .post(`/eventos/${eventoId}/participantes`)
            .set('Authorization', `Bearer ${token}`)
            .send({ usuario_id: UUID_INVALIDO });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID do usuário inválido.");
    });
});