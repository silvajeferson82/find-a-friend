import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '@/app'

describe('Register Org (E2E)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to register', async () => {
    const response = await request(app.server).post('/orgs').send({
      name: 'Pet Love',
      email: 'petlove@example.com',
      password: '123456',
      address: 'Rua das Flores, 123',
      whatsapp: '11999999999',
      role: 'ADMIN',
    })

    expect(response.statusCode).toEqual(201)
  })

  it('should not be able to register with same email twice', async () => {
    await request(app.server).post('/orgs').send({
      name: 'Pet Love',
      email: 'petlove@example.com',
      password: '123456',
      address: 'Rua das Flores, 123',
      whatsapp: '11999999999',
      role: 'ADMIN',
    })

    const response = await request(app.server).post('/orgs').send({
      name: 'Pet Love 2',
      email: 'petlove@example.com',
      password: '123456',
      address: 'Rua das Rosas, 456',
      whatsapp: '11988888888',
      role: 'MEMBER',
    })

    expect(response.statusCode).toEqual(409)
  })
})
