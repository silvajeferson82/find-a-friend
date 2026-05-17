# FindAFriend — API de Adoção de Animais

## Conheça o Projeto

API REST para um sistema de adoção de animais, construída com os princípios **SOLID** e **testes automatizados**. A API permite o cadastro de **ORGs** e **pets**, listagem de animais por cidade com filtros por características, e o contato para adoção é feito via WhatsApp diretamente com a ORG responsável.

> Este projeto utiliza como referência técnica a estrutura de pastas, padrões de projeto e tecnologias definidas em [`reference.md`](./reference.md).

---

## Funcionalidades da Aplicação

- Cadastro de uma ORG
- Login de uma ORG
- Cadastro de um pet (vinculado a uma ORG)
- Listagem de pets disponíveis em uma cidade
- Filtragem de pets por características (idade, porte, etc.)
- Visualização de detalhes de um pet específico

## Regras de Negócio

- A cidade é **obrigatória** para listar pets
- Toda ORG deve ter **endereço** e **número de WhatsApp**
- Todo pet deve estar **vinculado a uma ORG**
- O contato para adoção é feito via **WhatsApp** diretamente com a ORG
- Filtros de características do pet (exceto cidade) são **opcionais**
- Acesso administrativo exige que a ORG esteja **logada**

---

## Passo a Passo de Implementação

### Fase 1 — Setup do Projeto

1. Inicializar o projeto Node.js com `npm init`
2. Instalar dependências de produção:
   - `fastify`, `@fastify/jwt`, `@fastify/cookie`
   - `@prisma/client`
   - `zod`, `bcryptjs`, `dayjs`
3. Instalar dependências de desenvolvimento:
   - `typescript`, `tsx`, `tsup`, `tsconfig-paths`
   - `vitest`, `supertest`, `@vitest/coverage-v8`, `vitest-mock-extended`
   - `prisma`, `dotenv`, `dotenv-cli`
   - `eslint`, `@rocketseat/eslint-config`
   - `@types/node`, `@types/bcryptjs`, `@types/supertest`
4. Configurar `tsconfig.json` (`strict: true`, path alias `@/*` → `./src/*`)
5. Configurar `vite.config.ts` com projetos **unit** e **e2e** do Vitest
6. Configurar ESLint com `@rocketseat/eslint-config/node`
7. Criar `.env.example` com as variáveis necessárias
8. Configurar Docker Compose para PostgreSQL

### Fase 2 — Prisma Schema

1. Inicializar Prisma: `npx prisma init`
2. Criar migration inicial com os modelos:
   - **ORG**: `id`, `name`, `email`, `password_hash`, `address`, `whatsapp`, `role`, `created_at`
   - **Pet**: `id`, `name`, `age`, `size`, `energy_level`, `independence_level`, `environment`, `description`, `city`, `org_id` (FK), `created_at`
3. Aplicar `@@map()` para nomes snake_case no banco
4. Criar ambiente de teste customizado em `prisma/vitest-environment-prisma/`

### Fase 3 — Estrutura de Pastas

```
src/
├── @types/
├── env/
├── http/
│   ├── controllers/
│   │   ├── orgs/
│   │   └── pets/
│   └── middlewares/
├── lib/
├── repositories/
│   ├── prisma/
│   └── in-memory/
├── use-cases/
│   ├── factories/
│   └── errors/
├── utils/
│   └── test/
├── app.ts
└── server.ts
```

### Fase 4 — Camada de Repositórios

1. Criar interface `OrgsRepository` com métodos:
   - `findById`, `findByEmail`, `create`
2. Criar interface `PetsRepository` com métodos:
   - `findById`, `findManyByCity`, `findManyByCharacteristics`, `create`
3. Implementar `PrismaOrgsRepository` e `PrismaPetsRepository`
4. Implementar `InMemoryOrgsRepository` e `InMemoryPetsRepository` para testes

### Fase 5 — Casos de Uso + Testes Unitários

Criar cada caso de uso **junto com seu respectivo teste unitário**. Os testes usam repositórios in-memory e validam todas as regras de negócio.

1. **RegisterOrgUseCase** + `register-org.spec.ts`
   - valida e-mail único, cria ORG com endereço e WhatsApp
2. **AuthenticateOrgUseCase** + `authenticate-org.spec.ts`
   - valida credenciais, retorna dados da ORG
3. **GetOrgProfileUseCase** + `get-org-profile.spec.ts`
   - retorna perfil da ORG logada
4. **RegisterPetUseCase** + `register-pet.spec.ts`
   - cria pet vinculado a uma ORG
5. **FetchPetsByCityUseCase** + `fetch-pets-by-city.spec.ts`
   - lista pets em uma cidade (cidade obrigatória)
6. **FetchPetsByCharacteristicsUseCase** + `fetch-pets-by-characteristics.spec.ts`
   - lista pets com filtros opcionais (age, size, energy_level, independence_level, environment)
7. **GetPetDetailsUseCase** + `get-pet-details.spec.ts`
   - retorna detalhes de um pet específico

### Fase 6 — Factories

Criar funções `make*UseCase()` para cada caso de uso, seguindo o padrão de injeção de dependência.

### Fase 7 — Erros de Domínio

Criar classes de erro em `use-cases/errors/`:
- `OrgAlreadyExistsError`
- `InvalidCredentialsError`
- `ResourceNotFoundError`

### Fase 8 — Controllers HTTP + Testes E2E

Criar cada controller **junto com seu respectivo teste E2E**. Os testes usam Prisma real com schema PostgreSQL isolado.

1. **Orgs**
   - `POST /orgs` → cadastro (register) + `register.spec.ts`
   - `POST /sessions` → login (authenticate) + `authenticate.spec.ts`
   - `PATCH /token/refresh` → refresh do token + `refresh.spec.ts`
   - `GET /orgs/profile` → perfil (autenticado) + `profile.spec.ts`

2. **Pets**
   - `POST /pets` → cadastro (autenticado como ADMIN) + `create.spec.ts`
   - `GET /pets?city=...&age=...&size=...` → listar com filtros opcionais + `list.spec.ts`
   - `GET /pets/:petId` → detalhes + `details.spec.ts`

### Fase 9 — Middlewares

- `verify-jwt.ts` — verifica token JWT
- `verify-user-role.ts` — factory para verificar role `ADMIN`

### Fase 10 — Autenticação

- Access token JWT com expiração curta (10 min)
- Refresh token em httpOnly cookie com expiração longa (7 dias)
- Role `ADMIN` para ORGs

### Fase 11 — Tratamento de Erros

- Error handler global no Fastify
- Controllers capturam erros de domínio e retornam status HTTP apropriados
- Erros de validação Zod retornam 400

### Fase 12 — CI/CD

- GitHub Action para unit tests (disparo em `push`)
- GitHub Action para E2E tests (disparo em `pull_request` com serviço PostgreSQL)

---

## Checklist de Tarefas

### Setup
- [ ] `npm init` no projeto
- [ ] Instalação das dependências de produção e desenvolvimento
- [ ] Configuração do `tsconfig.json` (strict, path alias @/)
- [ ] Configuração do `vite.config.ts` (projetos unit e e2e)
- [ ] Configuração do ESLint (`@rocketseat/eslint-config/node`)
- [ ] Criação do `.env.example`
- [ ] Configuração do Docker Compose (PostgreSQL)

### Banco de Dados
- [ ] Inicialização do Prisma (`npx prisma init`)
- [ ] Criação do schema com modelos ORG e Pet
- [ ] Criação da migration inicial
- [ ] Criação do ambiente de teste customizado (`prisma/vitest-environment-prisma/`)

### Repositórios
- [ ] Interface `OrgsRepository`
- [ ] Interface `PetsRepository`
- [ ] Implementação Prisma (`PrismaOrgsRepository`, `PrismaPetsRepository`)
- [ ] Implementação InMemory (`InMemoryOrgsRepository`, `InMemoryPetsRepository`)

### Use Cases + Testes Unitários
- [ ] RegisterOrgUseCase + `register-org.spec.ts`
- [ ] AuthenticateOrgUseCase + `authenticate-org.spec.ts`
- [ ] GetOrgProfileUseCase + `get-org-profile.spec.ts`
- [ ] RegisterPetUseCase + `register-pet.spec.ts`
- [ ] FetchPetsByCityUseCase + `fetch-pets-by-city.spec.ts`
- [ ] FetchPetsByCharacteristicsUseCase + `fetch-pets-by-characteristics.spec.ts`
- [ ] GetPetDetailsUseCase + `get-pet-details.spec.ts`

### Factories
- [ ] Factory para cada caso de uso (`make*UseCase`)

### Erros de Domínio
- [ ] `OrgAlreadyExistsError`
- [ ] `InvalidCredentialsError`
- [ ] `ResourceNotFoundError`

### Controllers + Testes E2E
- [ ] `POST /orgs` + `register.spec.ts`
- [ ] `POST /sessions` + `authenticate.spec.ts`
- [ ] `PATCH /token/refresh` + `refresh.spec.ts`
- [ ] `GET /orgs/profile` + `profile.spec.ts`
- [ ] `POST /pets` + `create.spec.ts`
- [ ] `GET /pets` (com filtros) + `list.spec.ts`
- [ ] `GET /pets/:petId` + `details.spec.ts`

### Infraestrutura
- [ ] Middleware `verify-jwt`
- [ ] Middleware `verify-user-role`
- [ ] Error handler global
- [ ] CI/CD — GitHub Action para unit tests
- [ ] CI/CD — GitHub Action para E2E tests
