import type { PetsRepository } from '@/repositories/pets-repository'
import type { Pet } from '@prisma/client'

interface FetchPetsByCharacteristicsUseCaseRequest {
  city: string
  age?: string
  size?: string
  energy_level?: string
  independence_level?: string
  environment?: string
  page?: number
}

interface FetchPetsByCharacteristicsUseCaseResponse {
  pets: Pet[]
}

export class FetchPetsByCharacteristicsUseCase {
  constructor(private petsRepository: PetsRepository) {}

  async execute({
    city,
    age,
    size,
    energy_level,
    independence_level,
    environment,
    page = 1,
  }: FetchPetsByCharacteristicsUseCaseRequest): Promise<FetchPetsByCharacteristicsUseCaseResponse> {
    const pets = await this.petsRepository.findManyByCity({
      city,
      age,
      size,
      energy_level,
      independence_level,
      environment,
      page,
    })

    return {
      pets,
    }
  }
}
