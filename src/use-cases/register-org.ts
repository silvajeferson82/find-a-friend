import { hash } from 'bcryptjs'
import type { OrgsRepository } from '@/repositories/orgs-repository'
import { OrgAlreadyExistsError } from './errors/org-already-exists-error'
import type { Org } from '@prisma/client'

interface RegisterOrgUseCaseRequest {
  name: string
  email: string
  password: string
  address: string
  whatsapp: string
  role: 'ADMIN' | 'MEMBER'
}

interface RegisterOrgUseCaseResponse {
  org: Org
}

export class RegisterOrgUseCase {
  constructor(private orgsRepository: OrgsRepository) {}

  async execute({
    name,
    email,
    password,
    address,
    whatsapp,
    role,
  }: RegisterOrgUseCaseRequest): Promise<RegisterOrgUseCaseResponse> {
    const password_hash = await hash(password, 6)

    const orgWithSameEmail = await this.orgsRepository.findByEmail(email)

    if (orgWithSameEmail) {
      throw new OrgAlreadyExistsError()
    }

    const org = await this.orgsRepository.create({
      name,
      email,
      password_hash,
      address,
      whatsapp,
      role,
    })

    return {
      org,
    }
  }
}
