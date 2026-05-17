import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '@/app'

describe('Authenticate Org (E2E)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to authenticate', async () => {
    await request(app.server).post('/orgs').send({
      name: 'Pet Love',
      email: 'petlove@example.com',
      password: '123456',
      address: 'Rua das Flores, 123',
      whatsapp: '11999999999',
      role: 'ADMIN',
    })

    const response = await request(app.server).post('/sessions').send({
      email: 'petlove@example.com',
      password: '123456',
    })

    expect(response.statusCode).toEqual(200)
    expect(response.body).toEqual({
      token: expect.any(String),
    })
  })

  it('should not be able to authenticate with wrong credentials', async () => {
    const response = await request(app.server).post('/sessions').send({
      email: 'wrong@example.com',
      password: '123456',
    })

    expect(response.statusCode).toEqual(400)
  })
})
