# Encontros Esportivos
Uma plataforma para criar e se inscrever em jogos de forma simples.

## Documentação
Histórias de Usuário: https://www.notion.so/Hist-rias-de-Usu-rio-33e527bf0227804fbc10dd77cb72eab5?source=copy_link  
Análise de Requisitos: https://www.notion.so/An-lise-de-Requisitos-Encontros-Esportivos-330527bf0227802facf6ef990d6c7edd

## Funcionalidades
- [ ] Cadastro e login de usuários  
- [ ] Criação de partidas esportivas  
- [ ] Inscrição em jogos  
- [ ] Listagem de eventos disponíveis  
- [ ] Sistema de avaliações  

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

#### Verificação do Banco de Dados
```bash
docker exec -it postgres_eventos psql -U admin -d db_eventos
```

```bash
SELECT * FROM eventos
```
```bash
SELECT * FROM usuarios
```

## Licença
Este projeto está sob a licença CC0-1.0.
