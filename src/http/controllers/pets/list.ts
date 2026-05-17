import z from 'zod'
import type { FastifyRequest, FastifyReply } from 'fastify'
import { makeFetchPetsByCharacteristicsUseCase } from '@/use-cases/factories/make-fetch-pets-by-characteristics-use-case'

export async function list(request: FastifyRequest, reply: FastifyReply) {
  const listPetsQuerySchema = z.object({
    city: z.string(),
    age: z.string().optional(),
    size: z.string().optional(),
    energy_level: z.string().optional(),
    independence_level: z.string().optional(),
    environment: z.string().optional(),
    page: z.coerce.number().default(1),
  })

  const { city, age, size, energy_level, independence_level, environment, page } =
    listPetsQuerySchema.parse(request.query)

  const fetchPetsUseCase = makeFetchPetsByCharacteristicsUseCase()

  const { pets } = await fetchPetsUseCase.execute({
    city,
    age,
    size,
    energy_level,
    independence_level,
    environment,
    page,
  })

  return reply.status(200).send({ pets })
}
