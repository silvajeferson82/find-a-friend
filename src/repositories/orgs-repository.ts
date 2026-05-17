import type { Org } from '@prisma/client'

export interface OrgsRepository {
  findById(id: string): Promise<Org | null>
  findByEmail(email: string): Promise<Org | null>
  create(data: { name: string; email: string; password_hash: string; address: string; whatsapp: string; role: 'ADMIN' | 'MEMBER' }): Promise<Org>
}
