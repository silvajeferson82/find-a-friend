import { prisma } from '@/lib/prisma'
import type { OrgsRepository } from '../orgs-repository'

export class PrismaOrgsRepository implements OrgsRepository {
  findById(id: string) {
    return prisma.org.findUnique({
      where: { id },
    })
  }

  findByEmail(email: string) {
    return prisma.org.findUnique({
      where: { email },
    })
  }

  async create(data: { name: string; email: string; password_hash: string; address: string; whatsapp: string; role: 'ADMIN' | 'MEMBER' }) {
    const org = await prisma.org.create({ data })
    return org
  }
}
