import { beforeEach, describe, expect, it } from 'vitest'
import { hash } from 'bcryptjs'
import { RegisterPetUseCase } from './register-pet'
import { InMemoryPetsRepository } from '@/repositories/in-memory/in-memory-pets-repository'
import { InMemoryOrgsRepository } from '@/repositories/in-memory/in-memory-orgs-repository'
import { ResourceNotFoundError } from './errors/resource-not-found-error'

let petsRepository: InMemoryPetsRepository
let orgsRepository: InMemoryOrgsRepository
let sut: RegisterPetUseCase

describe('Register Pet Use Case', () => {
  beforeEach(() => {
    petsRepository = new InMemoryPetsRepository()
    orgsRepository = new InMemoryOrgsRepository()
    sut = new RegisterPetUseCase(petsRepository, orgsRepository)
  })

  it('should be able to register a pet', async () => {
    const org = await orgsRepository.create({
      name: 'Pet Love',
      email: 'petlove@example.com',
      password_hash: await hash('123456', 6),
      address: 'Rua das Flores, 123',
      whatsapp: '11999999999',
      role: 'ADMIN',
    })

    const { pet } = await sut.execute({
      name: 'Buddy',
      age: 'FILHOTE',
      size: 'PEQUENO',
      energy_level: 'ALTA',
      independence_level: 'BAIXO',
      environment: 'AMBIENTE_INTERNO',
      description: 'Cão amigável',
      city: 'São Paulo',
      orgId: org.id,
    })

    expect(pet.id).toEqual(expect.any(String))
    expect(pet.org_id).toEqual(org.id)
  })

  it('should not be able to register a pet with non-existing org', async () => {
    await expect(() =>
      sut.execute({
        name: 'Buddy',
        age: 'FILHOTE',
        size: 'PEQUENO',
        energy_level: 'ALTA',
        independence_level: 'BAIXO',
        environment: 'AMBIENTE_INTERNO',
        city: 'São Paulo',
        orgId: 'non-existing-id',
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError)
  })
})
