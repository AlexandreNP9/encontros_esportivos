const request = require('supertest');
const app = require('../index');
const pool = require('../src/config/db');

afterAll(async () => {
    await pool.end();
});

describe('Testes da Rota POST /eventos', () => {
    let criadorId;

    beforeAll(async () => {
        const result = await pool.query(`
            INSERT INTO usuarios (nome, sobrenome, email, senha)
            VALUES ($1, $2, $3, $4)
            RETURNING id;
        `, ['Criador', 'Evento', `criador_${Math.random()}@email.com`, 'hash']);

        criadorId = result.rows[0].id;
    });

    afterAll(async () => {
        await pool.query(`DELETE FROM eventos WHERE titulo LIKE 'Teste Evento%'`);
        await pool.query(`DELETE FROM usuarios WHERE id = $1`, [criadorId]);
    });

    it('Cenário de Falha: Deve retornar 400 se faltar campos obrigatórios', async () => {
        const response = await request(app)
            .post('/eventos')
            .send({ titulo: "Teste Evento" });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Erro: Todos os campos são obrigatórios.");
    });

    it('Cenário de Falha: Deve retornar 400 se qtde_pessoas for inválida', async () => {
        const response = await request(app)
            .post('/eventos')
            .send({
                titulo: "Teste Evento",
                localidade: "Quadra X",
                esporte: "Vôlei",
                qtde_pessoas: -1,
                dat_hora: "2026-12-31 10:00:00",
                criador_id: criadorId
            });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("Quantidade de pessoas deve ser um número inteiro positivo.");
    });

    it('Cenário de Falha: Deve retornar 400 se data for inválida', async () => {
        const response = await request(app)
            .post('/eventos')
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

    it('Cenário de Sucesso: Deve retornar 201 e salvar no banco', async () => {
        const response = await request(app)
            .post('/eventos')
            .send({
                titulo: "Teste Evento Sucesso",
                localidade: "Quadra Central",
                esporte: "Vôlei",
                qtde_pessoas: 12,
                dat_hora: "2026-12-31 10:00:00",
                criador_id: criadorId
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('evento');
        expect(response.body.mensagem).toBe("Evento criado com sucesso.");
        expect(response.body.evento.titulo).toBe("Teste Evento Sucesso");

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

    afterAll(async () => {
        await pool.query(`DELETE FROM eventos WHERE id = $1`, [eventoCriado.id]);
        await pool.query(`DELETE FROM usuarios WHERE id = $1`, [criadorId]);
    });

    describe('GET /eventos/:id', () => {
        it('Cenário de Sucesso: Deve retornar 200 e os dados do evento', async () => {
            const response = await request(app).get(`/eventos/${eventoCriado.id}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('evento');
            expect(response.body.evento.id).toBe(eventoCriado.id);
        });

        it('Cenário de Falha: Deve retornar 404 se não existir', async () => {
            const response = await request(app).get('/eventos/999999');

            expect(response.status).toBe(404);
            expect(response.body.mensagem).toBe("Evento não encontrado.");
        });

        it('Cenário de Falha: Deve retornar 400 se ID inválido', async () => {
            const response = await request(app).get('/eventos/abc');

            expect(response.status).toBe(400);
            expect(response.body.mensagem).toBe("ID inválido. Deve ser um número inteiro positivo.");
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
    });
});

describe('Testes da Rota DELETE /eventos/:id', () => {
    let eventoId;
    let criadorId;

    beforeAll(async () => {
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

    afterAll(async () => {
        await pool.query(`DELETE FROM usuarios WHERE id = $1`, [criadorId]);
    });

    it('Cenário de Sucesso: Deve deletar o evento', async () => {
        const response = await request(app).delete(`/eventos/${eventoId}`);

        expect(response.status).toBe(200);
        expect(response.body.mensagem).toBe("Evento deletado com sucesso.");
    });

    it('Cenário de Falha: Deve retornar 404 se não existir', async () => {
        const response = await request(app).delete('/eventos/999999');

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha: Deve retornar 400 se ID inválido', async () => {
        const response = await request(app).delete('/eventos/abc');

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID inválido. Deve ser um número inteiro positivo.");
    });
});

describe('Testes da Rota PATCH /eventos/:id', () => {
    let eventoId;
    let criadorId;

    beforeAll(async () => {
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

    afterAll(async () => {
        await pool.query(`DELETE FROM eventos WHERE id = $1`, [eventoId]);
        await pool.query(`DELETE FROM usuarios WHERE id = $1`, [criadorId]);
    });

    it('Cenário de Sucesso: Deve atualizar apenas um campo', async () => {
        const response = await request(app)
            .patch(`/eventos/${eventoId}`)
            .send({
                titulo: "Evento Atualizado PATCH"
            });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('evento');
        expect(response.body.evento.titulo).toBe("Evento Atualizado PATCH");

        // Confirma no banco
        const resultado = await pool.query(
            'SELECT titulo FROM eventos WHERE id = $1',
            [eventoId]
        );

        expect(resultado.rows[0].titulo).toBe("Evento Atualizado PATCH");
    });

    it('Cenário de Falha: Deve retornar 404 se não existir', async () => {
        const response = await request(app)
            .patch('/eventos/999999')
            .send({ titulo: "Teste" });

        expect(response.status).toBe(404);
        expect(response.body.mensagem).toBe("Evento não encontrado.");
    });

    it('Cenário de Falha: Deve retornar 400 se ID inválido', async () => {
        const response = await request(app)
            .patch('/eventos/abc')
            .send({ titulo: "Teste" });

        expect(response.status).toBe(400);
        expect(response.body.mensagem).toBe("ID inválido. Deve ser um número inteiro positivo.");
    });
});