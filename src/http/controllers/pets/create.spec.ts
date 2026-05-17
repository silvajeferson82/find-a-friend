import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '@/app'
import { createAndAuthenticateOrg } from '@/utils/test/create-and-authenticate-org'

describe('Create Pet (E2E)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to create a pet', async () => {
    const { token } = await createAndAuthenticateOrg(app, true)

    const response = await request(app.server)
      .post('/pets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Buddy',
        age: 'FILHOTE',
        size: 'PEQUENO',
        energy_level: 'ALTA',
        independence_level: 'BAIXO',
        environment: 'AMBIENTE_INTERNO',
        description: 'Cão amigável',
        city: 'São Paulo',
      })

    expect(response.statusCode).toEqual(201)
    expect(response.body.pet).toEqual(
      expect.objectContaining({
        name: 'Buddy',
      }),
    )
  })

  it('should not be able to create a pet without admin role', async () => {
    const { token } = await createAndAuthenticateOrg(app, false)

    const response = await request(app.server)
      .post('/pets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Buddy',
        age: 'FILHOTE',
        size: 'PEQUENO',
        energy_level: 'ALTA',
        independence_level: 'BAIXO',
        environment: 'AMBIENTE_INTERNO',
        city: 'São Paulo',
      })

    expect(response.statusCode).toEqual(401)
  })
})
