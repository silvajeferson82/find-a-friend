import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '@/app'
import { createAndAuthenticateOrg } from '@/utils/test/create-and-authenticate-org'

describe('Pet Details (E2E)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  it('should be able to get pet details', async () => {
    const { token } = await createAndAuthenticateOrg(app, true)

    const createResponse = await request(app.server)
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

    const petId = createResponse.body.pet.id

    const response = await request(app.server)
      .get(`/pets/${petId}`)
      .send()

    expect(response.statusCode).toEqual(200)
    expect(response.body.pet).toEqual(
      expect.objectContaining({
        name: 'Buddy',
      }),
    )
  })

  it('should return 404 for non-existing pet', async () => {
    const response = await request(app.server)
      .get('/pets/00000000-0000-0000-0000-000000000000')
      .send()

    expect(response.statusCode).toEqual(404)
  })
})
