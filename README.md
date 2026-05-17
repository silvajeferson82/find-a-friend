# FindAFriend 🐾

API para gerenciamento de adoção de animais. Organizações (ORGs) podem se cadastrar, registrar pets disponíveis para adoção e usuários podem buscar animais por cidade e características.

## Regras de negócio

- ORGs precisam se cadastrar com e-mail, endereço e WhatsApp
- A autenticação é via JWT com refresh token em cookie
- Pets possuem: nome, idade, porte, nível de energia, nível de independência, ambiente e cidade
- A listagem de pets é filtrada obrigatoriamente por cidade
- Filtros adicionais opcionais: idade, porte, nível de energia, nível de independência e ambiente
- Apenas ORGs autenticadas com papel `ADMIN` podem cadastrar pets
- ORGs têm acesso ao próprio perfil após autenticação

## Tecnologias

| Camada        | Tecnologia                                    |
| ------------- | --------------------------------------------- |
| Runtime       | Node.js ≥ 18                                  |
| Linguagem     | TypeScript (strict mode)                      |
| Framework     | Fastify                                       |
| ORM           | Prisma                                        |
| Banco         | PostgreSQL                                    |
| Validação     | Zod                                           |
| Autenticação  | JWT + Cookie (via @fastify/jwt)               |
| Hash de senha | bcryptjs                                      |
| Testes        | Vitest (unit + e2e)                           |
| Docker        | PostgreSQL container                          |
| Build         | tsup                                          |
| Dev server    | tsx watch                                     |

## Arquitetura e padrões

- **Clean Architecture / DDD**: separação em camadas HTTP (controllers), use-cases (regras de negócio) e repositories (acesso a dados)
- **Repository Pattern**: interfaces de repositório com implementações `Prisma*Repository` e `InMemory*Repository` (para testes)
- **Dependency Injection**: repositórios injetados via construtor dos use cases
- **Factory Pattern**: funções `make*UseCase` centralizam a instanciação com as dependências reais
- **Error handling**: erros de domínio como classes customizadas (`OrgAlreadyExistsError`, `ResourceNotFoundError`, `InvalidCredentialsError`)
- **Validação de entrada**: schemas Zod nos controllers
- **Testes**: unitários (use-cases com repositórios in-memory) + e2e (controllers com banco PostgreSQL via Prisma)

## Estrutura de pastas

```
src/
├── @types/                    # Augmentação de tipos (fastify-jwt)
├── env/                       # Validação de variáveis de ambiente
├── http/
│   ├── controllers/
│   │   ├── orgs/              # Cadastro, autenticação, perfil, refresh
│   │   └── pets/              # Cadastro, listagem, detalhes
│   └── middlewares/           # verify-jwt, verify-user-role
├── lib/                       # Singleton do PrismaClient
├── repositories/
│   ├── in-memory/             # Repositórios para testes unitários
│   └── prisma/                # Repositórios com banco real
├── use-cases/
│   ├── errors/                # Erros de domínio
│   └── factories/             # Fábricas de use cases
├── utils/
│   └── test/                  # Helpers para testes e2e
├── app.ts                     # Configuração do Fastify
└── server.ts                  # Entry point
prisma/
├── migrations/                # Migrations do banco
├── schema.prisma              # Schema do banco de dados
└── vitest-environment-prisma/ # Ambiente customizado para testes e2e
```

## Rotas da API

| Método | Rota              | Autenticação       | Descrição                     |
| ------ | ----------------- | ------------------ | ----------------------------- |
| POST   | /orgs             | -                  | Cadastrar ORG                 |
| POST   | /sessions         | -                  | Autenticar ORG                |
| PATCH  | /token/refresh    | -                  | Renovar token                 |
| GET    | /orgs/profile     | JWT                | Perfil da ORG                 |
| POST   | /pets             | JWT + ADMIN        | Cadastrar pet                 |
| GET    | /pets             | -                  | Listar pets por cidade        |
| GET    | /pets/:petId      | -                  | Detalhes do pet               |

## Como iniciar o projeto

### Pré-requisitos

- Node.js ≥ 18
- Docker e Docker Compose

### Passo a passo

```bash
# 1. Clone o repositório
git clone <url-do-repositorio>
cd find-a-friend

# 2. Instale as dependências
npm install

# 3. Copie o arquivo de variáveis de ambiente
cp .env.example .env

# 4. Suba o container do PostgreSQL
npm run docker:up

# 5. Execute as migrations do Prisma
npx prisma migrate dev

# 6. Inicie o servidor em modo desenvolvimento
npm run start:dev
```

O servidor estará disponível em `http://localhost:3333`.

### Comandos úteis

```bash
npm run start:dev       # Servidor em modo desenvolvimento com hot-reload
npm run build           # Compilar para produção
npm run start           # Iniciar servidor compilado

npm run test            # Testes unitários
npm run test:e2e        # Testes e2e
npm run test:watch      # Testes unitários em modo watch
npm run test:coverage   # Testes com cobertura

npm run docker:up       # Subir PostgreSQL
npm run docker:down     # Parar PostgreSQL
```
