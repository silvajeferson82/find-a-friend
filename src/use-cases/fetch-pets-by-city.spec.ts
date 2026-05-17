import { beforeEach, describe, expect, it } from 'vitest'
import { FetchPetsByCityUseCase } from './fetch-pets-by-city'
import { InMemoryPetsRepository } from '@/repositories/in-memory/in-memory-pets-repository'

let petsRepository: InMemoryPetsRepository
let sut: FetchPetsByCityUseCase

describe('Fetch Pets By City Use Case', () => {
  beforeEach(() => {
    petsRepository = new InMemoryPetsRepository()
    sut = new FetchPetsByCityUseCase(petsRepository)
  })

  it('should be able to fetch pets by city', async () => {
    await petsRepository.create({
      name: 'Buddy',
      age: 'FILHOTE',
      size: 'PEQUENO',
      energy_level: 'ALTA',
      independence_level: 'BAIXO',
      environment: 'AMBIENTE_INTERNO',
      city: 'São Paulo',
      org_id: 'org-1',
    })

    await petsRepository.create({
      name: 'Rex',
      age: 'ADULTO',
      size: 'GRANDE',
      energy_level: 'MEDIA',
      independence_level: 'ALTO',
      environment: 'AMBIENTE_EXTERNO',
      city: 'São Paulo',
      org_id: 'org-1',
    })

    await petsRepository.create({
      name: 'Mimi',
      age: 'FILHOTE',
      size: 'PEQUENO',
      energy_level: 'BAIXA',
      independence_level: 'ALTO',
      environment: 'AMBIENTE_INTERNO',
      city: 'Rio de Janeiro',
      org_id: 'org-2',
    })

    const { pets } = await sut.execute({
      city: 'São Paulo',
    })

    expect(pets).toHaveLength(2)
    expect(pets).toEqual([
      expect.objectContaining({ name: 'Buddy' }),
      expect.objectContaining({ name: 'Rex' }),
    ])
  })
})
