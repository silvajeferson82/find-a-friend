import { beforeEach, describe, expect, it } from 'vitest'
import { hash } from 'bcryptjs'
import { AuthenticateOrgUseCase } from './authenticate-org'
import { InMemoryOrgsRepository } from '@/repositories/in-memory/in-memory-orgs-repository'
import { InvalidCredentialsError } from './errors/invalid-credentials-error'

let orgsRepository: InMemoryOrgsRepository
let sut: AuthenticateOrgUseCase

describe('Authenticate Org Use Case', () => {
  beforeEach(() => {
    orgsRepository = new InMemoryOrgsRepository()
    sut = new AuthenticateOrgUseCase(orgsRepository)
  })

  it('should be able to authenticate', async () => {
    await orgsRepository.create({
      name: 'Pet Love',
      email: 'petlove@example.com',
      password_hash: await hash('123456', 6),
      address: 'Rua das Flores, 123',
      whatsapp: '11999999999',
      role: 'ADMIN',
    })

    const { org } = await sut.execute({
      email: 'petlove@example.com',
      password: '123456',
    })

    expect(org.id).toEqual(expect.any(String))
  })

  it('should not be able to authenticate with wrong email', async () => {
    await expect(() =>
      sut.execute({
        email: 'wrong@example.com',
        password: '123456',
      }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError)
  })

  it('should not be able to authenticate with wrong password', async () => {
    await orgsRepository.create({
      name: 'Pet Love',
      email: 'petlove@example.com',
      password_hash: await hash('123456', 6),
      address: 'Rua das Flores, 123',
      whatsapp: '11999999999',
      role: 'ADMIN',
    })

    await expect(() =>
      sut.execute({
        email: 'petlove@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError)
  })
})
