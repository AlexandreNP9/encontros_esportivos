const pool = require('../config/db'); // puxa a conexão com o banco de dados.

const criarUsuario = async(req, res) => { // função principal. O async avisa o Node que terá operações assíncronas . O req serve para tratar requisições.
    try{
        const { nome, sobrenome, email, senha } = req.body; // o corpo de requisição.

        if (!nome || !sobrenome || !email || !senha) { // verificação no cenário de falha.
            return res.status(400).json({
                mensagem: "Erro: Nome, Sobrenome, E-mail e Senha são obrigatórios."
            });
        }

        const queryNova = `
                INSERT INTO usuarios (nome, sobrenome, email, senha) 
                VALUES ($1, $2, $3, $4) 
                RETURNING id, nome, sobrenome, email, criado_em;
        `; //o comando em SQL para fazer a inserção

        const valores = [nome, sobrenome, email, senha]; // é dito os valores da query.

        const resultado = await pool.query(queryNova, valores); // dispara o comando para o banco de dados. O await serve para esperar o bd salvar na tabela.

        return res.status(201).json({
            mensagem: "Usuário criado com sucesso",
            usuario: resultado.rows[0]
        });
    } catch (erro) {
        console.error("Erro ao criar usuário: ", erro);
        return res.status(500).json({
            mensagem: "Erro interno do servidor"
        });
    }
};

module.exports = { criarUsuario }; // exportar a função de um módulo para que outros arquivos possam usar.