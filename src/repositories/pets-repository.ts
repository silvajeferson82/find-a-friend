import type { Pet } from '@prisma/client'

export interface FindManyByCityParams {
  city: string
  age?: string
  size?: string
  energy_level?: string
  independence_level?: string
  environment?: string
  page?: number
}

export interface PetsRepository {
  findById(id: string): Promise<Pet | null>
  findManyByCity(params: FindManyByCityParams): Promise<Pet[]>
  create(data: { name: string; age: string; size: string; energy_level: string; independence_level: string; environment: string; description?: string | null; city: string; org_id: string }): Promise<Pet>
}
