const request = require('supertest');
const app = require('../index')
const pool = require('../src/config/db');
const bcrypt = require('bcrypt');

describe('Testes da Rota POST /usuarios', () => {
    afterAll(async () => {
        await pool.query("DELETE FROM usuarios WHERE email LIKE 'teste_%@email.com' OR email LIKE 'duplicado_%@email.com'");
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

    it('Cenário de Falha: Deve retornar 409 se o e-mail já estiver cadastrado', async  () => {
        const emailDuplicado = `duplicado_${Math.random()}@email.com`;

        await request(app)
            .post('/usuarios')
            .send({
                nome: "Walker",
                sobrenome: "Patterson",
                email: emailDuplicado,
                senha: "password"
            });

        const response = await request(app)
            .post('/usuarios')
            .send({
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
        
        const response = await request(app)
            .post('/usuarios')
            .send({
                nome: "Doris",
                sobrenome: "Mcclain",
                email: emailDinamico,
                senha: senhaOriginal
            })
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('usuario');
        expect(response.body.mensagem).toBe("Usuário criado com sucesso");
        expect(response.body.usuario).not.toHaveProperty('senha');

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