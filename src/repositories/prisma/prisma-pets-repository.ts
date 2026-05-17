import { prisma } from '@/lib/prisma'
import type { FindManyByCityParams, PetsRepository } from '../pets-repository'

export class PrismaPetsRepository implements PetsRepository {
  findById(id: string) {
    return prisma.pet.findUnique({
      where: { id },
    })
  }

  async findManyByCity(params: FindManyByCityParams) {
    const { city, age, size, energy_level, independence_level, environment, page = 1 } = params

    const where: Record<string, unknown> = { city }

    if (age) where.age = age
    if (size) where.size = size
    if (energy_level) where.energy_level = energy_level
    if (independence_level) where.independence_level = independence_level
    if (environment) where.environment = environment

    const pets = await prisma.pet.findMany({
      where,
      take: 20,
      skip: (page - 1) * 20,
    })

    return pets
  }

  async create(data: { name: string; age: string; size: string; energy_level: string; independence_level: string; environment: string; description?: string | null; city: string; org_id: string }) {
    const pet = await prisma.pet.create({ data })
    return pet
  }
}
