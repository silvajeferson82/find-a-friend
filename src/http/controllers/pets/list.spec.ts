import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '@/app'
import { prisma } from '@/lib/prisma'
import { createAndAuthenticateOrg } from '@/utils/test/create-and-authenticate-org'

describe('List Pets (E2E)', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(async () => {
    await prisma.$executeRawUnsafe('TRUNCATE pets, orgs CASCADE')
  })

  it('should be able to list pets by city', async () => {
    const { token } = await createAndAuthenticateOrg(app, true)

    await request(app.server)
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

    await request(app.server)
      .post('/pets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Rex',
        age: 'ADULTO',
        size: 'GRANDE',
        energy_level: 'MEDIA',
        independence_level: 'ALTO',
        environment: 'AMBIENTE_EXTERNO',
        city: 'São Paulo',
      })

    const response = await request(app.server)
      .get('/pets')
      .query({ city: 'São Paulo' })
      .send()

    expect(response.statusCode).toEqual(200)
    expect(response.body.pets).toHaveLength(2)
  })

  it('should be able to filter pets by city and age', async () => {
    const { token } = await createAndAuthenticateOrg(app, true)

    await request(app.server)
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

    await request(app.server)
      .post('/pets')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Rex',
        age: 'ADULTO',
        size: 'GRANDE',
        energy_level: 'MEDIA',
        independence_level: 'ALTO',
        environment: 'AMBIENTE_EXTERNO',
        city: 'São Paulo',
      })

    const response = await request(app.server)
      .get('/pets')
      .query({ city: 'São Paulo', age: 'FILHOTE' })
      .send()

    expect(response.statusCode).toEqual(200)
    expect(response.body.pets).toHaveLength(1)
    expect(response.body.pets[0]?.name).toEqual('Buddy')
  })
})
