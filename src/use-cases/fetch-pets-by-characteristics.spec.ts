import { beforeEach, describe, expect, it } from 'vitest'
import { FetchPetsByCharacteristicsUseCase } from './fetch-pets-by-characteristics'
import { InMemoryPetsRepository } from '@/repositories/in-memory/in-memory-pets-repository'

let petsRepository: InMemoryPetsRepository
let sut: FetchPetsByCharacteristicsUseCase

describe('Fetch Pets By Characteristics Use Case', () => {
  beforeEach(() => {
    petsRepository = new InMemoryPetsRepository()
    sut = new FetchPetsByCharacteristicsUseCase(petsRepository)
  })

  it('should be able to fetch pets by city and age', async () => {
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

    const { pets } = await sut.execute({
      city: 'São Paulo',
      age: 'FILHOTE',
    })

    expect(pets).toHaveLength(1)
    expect(pets[0]?.name).toEqual('Buddy')
  })

  it('should be able to fetch pets with multiple filters', async () => {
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
      age: 'FILHOTE',
      size: 'GRANDE',
      energy_level: 'MEDIA',
      independence_level: 'BAIXO',
      environment: 'AMBIENTE_EXTERNO',
      city: 'São Paulo',
      org_id: 'org-1',
    })

    const { pets } = await sut.execute({
      city: 'São Paulo',
      age: 'FILHOTE',
      size: 'PEQUENO',
    })

    expect(pets).toHaveLength(1)
    expect(pets[0]?.name).toEqual('Buddy')
  })

  it('should return all pets in city when no optional filters provided', async () => {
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

    const { pets } = await sut.execute({
      city: 'São Paulo',
    })

    expect(pets).toHaveLength(2)
  })
})
