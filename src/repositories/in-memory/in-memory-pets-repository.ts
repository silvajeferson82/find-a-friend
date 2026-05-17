import { randomUUID } from 'node:crypto'
import type { FindManyByCityParams, PetsRepository } from '../pets-repository'
import type { Pet } from '@prisma/client'

export class InMemoryPetsRepository implements PetsRepository {
  public items: Pet[] = []

  async findById(id: string) {
    const pet = this.items.find((item) => item.id === id)

    if (!pet) return null

    return pet
  }

  async findManyByCity(params: FindManyByCityParams) {
    const { city, age, size, energy_level, independence_level, environment, page = 1 } = params

    let pets = this.items.filter((item) => item.city === city)

    if (age) pets = pets.filter((item) => item.age === age)
    if (size) pets = pets.filter((item) => item.size === size)
    if (energy_level) pets = pets.filter((item) => item.energy_level === energy_level)
    if (independence_level) pets = pets.filter((item) => item.independence_level === independence_level)
    if (environment) pets = pets.filter((item) => item.environment === environment)

    return pets.slice((page - 1) * 20, page * 20)
  }

  async create(data: { name: string; age: string; size: string; energy_level: string; independence_level: string; environment: string; description?: string | null; city: string; org_id: string }) {
    const pet: Pet = {
      id: randomUUID(),
      name: data.name,
      age: data.age,
      size: data.size,
      energy_level: data.energy_level,
      independence_level: data.independence_level,
      environment: data.environment,
      description: data.description ?? null,
      city: data.city,
      org_id: data.org_id,
      created_at: new Date(),
    }

    this.items.push(pet)

    return pet
  }
}
