# Referência Técnica — Projeto Node.js com Fastify + Prisma + SOLID

## 1. Linguagem e Tecnologias

| Categoria | Tecnologia | Versão |
|---|---|---|
| **Linguagem** | TypeScript | 6.x |
| **Runtime** | Node.js | >= 18 |
| **Framework HTTP** | Fastify | 5.x |
| **ORM** | Prisma | 4.x |
| **Banco de Dados** | PostgreSQL | - |
| **Validação** | Zod | 4.x |
| **Autenticação** | @fastify/jwt + @fastify/cookie | - |
| **Hash de Senha** | bcryptjs | - |
| **Datas** | dayjs | - |
| **Build** | tsup | - |
| **Dev Server** | tsx (watch mode) | - |
| **Testes** | Vitest + supertest | - |
| **Coverage** | @vitest/coverage-v8 | - |
| **Linter** | ESLint + @rocketseat/eslint-config | - |
| **CI/CD** | GitHub Actions | - |
| **Container** | Docker Compose | - |

## 2. Scripts Principais

```json
"start:dev": "tsx watch src/server.ts",
"build": "tsup src --out-dir build",
"test": "vitest run --project unit",
"test:e2e": "vitest run --project e2e",
"test:coverage": "vitest run --coverage",
"test:watch": "vitest --project unit"
```

## 3. Estrutura de Pastas

```
src/
├── @types/               # Type augmentations (ex: fastify-jwt.d.ts)
├── env/                  # Validação de variáveis de ambiente com Zod
├── http/
│   ├── controllers/      # Handlers HTTP agrupados por domínio
│   │   └── <dominio>/
│   │       ├── routes.ts
│   │       ├── create.ts
│   │       ├── list.ts
│   │       └── *.spec.ts        # Testes E2E junto do controller
│   └── middlewares/       # Fastify middlewares/plugins
├── lib/                  # Configurações de bibliotecas (prisma.ts)
├── repositories/
│   ├── <entidade>-repository.ts           # Interface do repositório
│   ├── prisma/prisma-<entidade>-repository.ts  # Implementação Prisma
│   └── in-memory/in-memory-<entidade>-repository.ts  # Implementação em memória
├── use-cases/
│   ├── <acao>.ts         # Classes de caso de uso (regras de negócio)
│   ├── factories/        # Funções fábrica para DI
│   │   └── make-<acao>-use-case.ts
│   ├── errors/           # Erros de domínio
│   │   └── <nome>-error.ts
│   └── *.spec.ts         # Testes unitários dos use cases
├── utils/
│   ├── test/             # Helpers de teste
│   └── *.ts              # Funções utilitárias
├── app.ts                # Setup do Fastify (plugins, rotas, error handler)
└── server.ts             # Entry point do servidor
```

## 4. Padrões de Projeto

### 4.1 Repository Pattern

Interface define o contrato; duas implementações (Prisma para produção, InMemory para testes).

```typescript
// repositories/users-repository.ts
export interface UsersRepository {
  findById(id: string): Promise<User | null>
  findByEmail(email: string): Promise<User | null>
  create(data: Prisma.UserCreateInput): Promise<User>
}
```

### 4.2 Use Case Layer

Classes que encapsulam regras de negócio isoladas do framework HTTP. Recebem dependências via construtor. Método `execute()` tipado com `Request` e `Response`.

```typescript
// use-cases/register.ts
export class RegisterUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({ name, email, password }: RegisterUseCaseRequest): Promise<RegisterUseCaseResponse> {
    // regras de negócio aqui
  }
}
```

### 4.3 Factory Pattern

Funções que centralizam a criação dos use cases com as dependências corretas.

```typescript
// use-cases/factories/make-register-use-case.ts
export function makeRegisterUseCase() {
  const usersRepository = new PrismaUsersRepository()
  return new RegisterUseCase(usersRepository)
}
```

### 4.4 Domain Errors

Erros específicos como classes que estendem `Error`, separadas em arquivos individuais.

```typescript
// use-cases/errors/user-already-exists-error.ts
export class UserAlreadyExistsError extends Error {
  constructor() { super('E-mail already exists.') }
}
```

### 4.5 Thin Controllers

Controllers somente chamam o use case e tratam erros de domínio para status HTTP.

```typescript
export async function register(request: FastifyRequest, reply: FastifyReply) {
  const { name, email, password } = registerBodySchema.parse(request.body)
  try {
    const registerUseCase = makeRegisterUseCase()
    await registerUseCase.execute({ name, email, password })
  } catch (error) {
    if (error instanceof UserAlreadyExistsError)
      return reply.status(409).send({ message: error.message })
    return reply.status(500).send()
  }
  return reply.status(201).send()
}
```

## 5. Configurações e Convenções

### TypeScript

- `strict: true`
- `target: es2020`, `module: esnext`, `moduleResolution: bundler`
- Path alias: `@/*` → `./src/*`

### Variáveis de Ambiente

- Schema Zod em `src/env/index.ts` com `safeParse`
- Valores com `default()` para desenvolvimento local
- `.env.example` no repositório

### Rotas Fastify

- Agrupadas por domínio: `usersRoutes`, `gymsRoutes`, `checkInsRoutes`
- Middleware `onRequest` para autenticação JWT
- Middleware `onRequest` com factory `verifyUserRole` para permissão de admin

### Autenticação

- Access token JWT curto (10 min) via body
- Refresh token JWT longo (7 dias) via httpOnly cookie
- Rota `PATCH /token/refresh` para renovar o token

### Prisma

- Schema com `@@map()` para nomes snake_case no banco
- IDs UUID via `@default(uuid())`
- Timestamps: `created_at` com `@default(now())` e `updated_at` com `@updatedAt`
- Testes E2E com schema PostgreSQL isolado (schema UUID por execução)

### Testes

- **Unitários** (`src/use-cases/`): usam repositórios in-memory, sem banco
- **E2E** (`src/http/controllers/`): usam Prisma real + ambiente customizado vitest
- Variável `sut` para o caso de uso testado
- `beforeEach` recria as dependências
- Paginação padronizada: 20 itens por página com `take: 20, skip: (page - 1) * 20`
