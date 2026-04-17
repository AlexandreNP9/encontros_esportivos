# Encontros Esportivos
Uma plataforma para criar e se inscrever em jogos de forma simples.

## Documentação
Descrição do projeto: https://www.notion.so/Descri-o-de-Projeto-330527bf0227802facf6ef990d6c7edd?pvs=25  
Histórias de Usuário: https://www.notion.so/Hist-rias-de-Usu-rio-e-detalhamento-33e527bf0227804fbc10dd77cb72eab5  

## Tecnologias
Frontend  
React

Backend  
Node.js

Banco de Dados  
PostgreSQL

## Como rodar o projeto
Por Docker ou configurando manualmente

### Docker
==> TO DO: FAZER PASSO A PASSO DO DOCKER

### Configuração manual
#### Pré-requisitos
* Node.js
* PostgreSQL
* npm ou yarn

#### Backend
```bash
cd backend
npm install
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm start
```

#### Banco de Dados
* Criar um banco PostgreSQL
* Configurar as variáveis de ambiente no backend

Exemplo de `.env`:
```
DATABASE_URL=postgres://user:password@localhost:5432/db_name
JWT_SECRET=your_secret_key
```

## Licença
Este projeto está sob a licença CC0-1.0.
