import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '@/app'

describe('Org Profile (E2E)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to get org profile', async () => {
    await request(app.server).post('/orgs').send({
      name: 'Pet Love',
      email: 'petlove@example.com',
      password: '123456',
      address: 'Rua das Flores, 123',
      whatsapp: '11999999999',
      role: 'ADMIN',
    })

    const authResponse = await request(app.server).post('/sessions').send({
      email: 'petlove@example.com',
      password: '123456',
    })

    const { token } = authResponse.body

    const response = await request(app.server)
      .get('/orgs/profile')
      .set('Authorization', `Bearer ${token}`)
      .send()

    expect(response.statusCode).toEqual(200)
    expect(response.body.org).toEqual(
      expect.objectContaining({
        name: 'Pet Love',
        email: 'petlove@example.com',
      }),
    )
  })

  it('should not be able to get profile without token', async () => {
    const response = await request(app.server).get('/orgs/profile').send()

    expect(response.statusCode).toEqual(401)
  })
})
