# Encontros Esportivos

Uma plataforma para criar, descobrir e participar de partidas esportivas de forma simples e rápida.

## Documentação
Histórias de Usuário: https://www.notion.so/Hist-rias-de-Usu-rio-33e527bf0227804fbc10dd77cb72eab5?source=copy_link  
Análise de Requisitos: https://www.notion.so/An-lise-de-Requisitos-Encontros-Esportivos-330527bf0227802facf6ef990d6c7edd

## Funcionalidades

- **Autenticação** — cadastro, login com JWT e logout de usuários
- **Eventos** — criação, listagem (com filtro por esporte e localidade), busca por ID, edição e exclusão de partidas
- **Participação** — inscrição e cancelamento de inscrição em eventos, verificação de inscrição e histórico de partidas criadas ou em que o usuário participa

## Tecnologias

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

## Como rodar o projeto

### 1. Clone o repositório

```bash
git clone https://github.com/AlexandreNP9/encontros_esportivos.git
cd diretorio/onde/foi/clonado
```

### 2. Configure o arquivo `.env`

Copie o arquivo de exemplo e preencha as variáveis:

```bash
cp .env.example .env
```

O `.env` fica na raiz do projeto e deve ter o seguinte formato:

```env
# Banco de dados
DB_USER=admin
DB_PASS=adminpassword
DB_NAME=db_eventos
DB_NAME_TEST=db_eventos_test

# JWT
JWT_SECRET=troque_por_um_segredo_forte
JWT_EXPIRES_IN=7d
```

> Troque `JWT_SECRET` por qualquer string longa e aleatória de sua escolha.

---

### Opção A — Docker (recomendado)

Sobe o banco, o backend e o frontend de uma vez:

```bash
docker compose up --build
```

| Serviço  | URL                    |
|----------|------------------------|
| Frontend | http://localhost:5173  |
| Backend  | http://localhost:3000  |
| Banco    | localhost:5433         |

Para parar:

```bash
docker compose down
```

---

### Opção B — Manual

#### Pré-requisitos
- Node.js
- PostgreSQL rodando localmente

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
npm run dev
```

> O frontend sobe em http://localhost:5173 e o backend em http://localhost:3000.

> O Swagger está em http://localhost:3000/api/docs

---

## Verificação do Banco de Dados

Acesse o banco via terminal (usando Docker):

```bash
docker exec -it postgres_eventos psql -U admin -d db_eventos
```

Consultas úteis:

```sql
SELECT * FROM eventos;
```

```sql
SELECT * FROM usuarios;
```
