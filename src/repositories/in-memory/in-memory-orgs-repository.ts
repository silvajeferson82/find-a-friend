import { randomUUID } from 'node:crypto'
import type { OrgsRepository } from '../orgs-repository'
import type { Org } from '@prisma/client'

export class InMemoryOrgsRepository implements OrgsRepository {
  public items: Org[] = []

  async findById(id: string) {
    const org = this.items.find((item) => item.id === id)

    if (!org) return null

    return org
  }

  async findByEmail(email: string) {
    const org = this.items.find((item) => item.email === email)

    if (!org) return null

    return org
  }

  async create(data: { name: string; email: string; password_hash: string; address: string; whatsapp: string; role: 'ADMIN' | 'MEMBER' }) {
    const org: Org = {
      id: randomUUID(),
      name: data.name,
      email: data.email,
      password_hash: data.password_hash,
      address: data.address,
      whatsapp: data.whatsapp,
      role: data.role,
      created_at: new Date(),
      updated_at: new Date(),
    }

    this.items.push(org)

    return org
  }
}
