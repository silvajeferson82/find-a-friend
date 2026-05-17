import type { PetsRepository } from '@/repositories/pets-repository'
import type { OrgsRepository } from '@/repositories/orgs-repository'
import { ResourceNotFoundError } from './errors/resource-not-found-error'
import type { Pet } from '@prisma/client'

interface RegisterPetUseCaseRequest {
  name: string
  age: string
  size: string
  energy_level: string
  independence_level: string
  environment: string
  description?: string
  city: string
  orgId: string
}

interface RegisterPetUseCaseResponse {
  pet: Pet
}

export class RegisterPetUseCase {
  constructor(
    private petsRepository: PetsRepository,
    private orgsRepository: OrgsRepository,
  ) {}

  async execute({
    name,
    age,
    size,
    energy_level,
    independence_level,
    environment,
    description,
    city,
    orgId,
  }: RegisterPetUseCaseRequest): Promise<RegisterPetUseCaseResponse> {
    const org = await this.orgsRepository.findById(orgId)

    if (!org) {
      throw new ResourceNotFoundError()
    }

    const pet = await this.petsRepository.create({
      name,
      age,
      size,
      energy_level,
      independence_level,
      environment,
      description,
      city,
      org_id: orgId,
    })

    return {
      pet,
    }
  }
}
