import { prisma } from '@/lib/prisma'
import { hash } from 'bcryptjs'
import type { FastifyInstance } from 'fastify'
import request from 'supertest'
import { randomUUID } from 'node:crypto'

export async function createAndAuthenticateOrg(
  app: FastifyInstance,
  isAdmin = false,
) {
  const email = `petlove-${randomUUID()}@example.com`

  await prisma.org.create({
    data: {
      name: 'Pet Love',
      email,
      password_hash: await hash('password123', 6),
      address: 'Rua das Flores, 123',
      whatsapp: '11999999999',
      role: isAdmin ? 'ADMIN' : 'MEMBER',
    },
  })

  const authResponse = await request(app.server).post('/sessions').send({
    email,
    password: 'password123',
  })

  const { token } = authResponse.body

  return { token }
}
